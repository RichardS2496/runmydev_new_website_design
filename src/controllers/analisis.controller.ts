/**
 * Servidor del analizador web: llamada a Google PageSpeed, caché de informes y límite de usos diarios.
 *
 * - Caché: cada URL analizada se guarda 24 h en el KV «ANALISIS». Repetirla es instantáneo y no gasta usos.
 * - Límite: ANALISIS_LIMITE_DIARIO análisis nuevos por persona y día (por defecto 3).
 *   La persona se identifica por su IP seudonimizada (hash con la fecha y un secreto): nunca se guarda la IP
 *   en claro y el registro caduca solo a las 24 h.
 * - Si el KV no está disponible, funciona igual pero sin caché ni límite.
 */
import { env } from 'cloudflare:workers';
import { ANALISIS_LIMITE_DIARIO, PSI_SERVER_KEY, TURNSTILE_SECRET } from 'astro:env/server';
import { CAMPOS_SERVIDOR, construirInforme, mensajeError, urlPsi, type Informe, type PsiRespuesta } from '@models/analisis';

interface KV {
  get(clave: string): Promise<string | null>;
  put(clave: string, valor: string, opciones?: { expirationTtl?: number }): Promise<void>;
}
const kv = (env as Record<string, unknown> | undefined)?.ANALISIS as KV | undefined;

export const LIMITE_DIARIO = ANALISIS_LIMITE_DIARIO;
const DIA = 86_400;

export class ErrorAnalisis extends Error {
  estado: number;
  constructor(mensaje: string, estado = 502) {
    super(mensaje);
    this.estado = estado;
  }
}

/** IP de quien hace la petición (en Cloudflare la fija la red: no se puede falsificar). */
export function ipDe(request: Request, clientAddress: () => string) {
  const ip = request.headers.get('cf-connecting-ip');
  if (ip) return ip;
  try {
    return clientAddress();
  } catch {
    return 'desconocida';
  }
}

export const MENSAJE_ROBOT = 'No hemos podido comprobar que no eres un robot. Recarga la página e inténtalo de nuevo.';

/** Verifica el token de Cloudflare Turnstile. Sin TURNSTILE_SECRET configurado, no se exige. */
export async function verificarHumano(token: unknown, ip: string): Promise<boolean> {
  if (!TURNSTILE_SECRET) return true;
  const form = new FormData();
  form.append('secret', TURNSTILE_SECRET);
  form.append('response', String(token || ''));
  if (ip && ip !== 'desconocida') form.append('remoteip', ip);
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
    return Boolean(((await r.json()) as { success?: boolean }).success);
  } catch {
    return false;
  }
}

async function sha256(texto: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const claveInforme = async (url: string) => `informe:${await sha256(url)}`;
/** `tipo` separa contadores: «uso» (análisis), «contacto» (formulario)… */
async function claveUso(ip: string, tipo = 'uso') {
  const dia = new Date().toISOString().slice(0, 10);
  const huella = await sha256(`${dia}|${ip}|${PSI_SERVER_KEY ?? 'runmydev'}`);
  return `${tipo}:${dia}:${huella.slice(0, 32)}`;
}

/** Informe guardado de esta URL (últimas 24 h), si lo hay. */
export async function informeEnCache(url: string): Promise<Informe | null> {
  if (!kv) return null;
  const guardado = await kv.get(await claveInforme(url));
  return guardado ? (JSON.parse(guardado) as Informe) : null;
}

/** Análisis nuevos que lleva hoy esta persona. */
export async function usosHoy(ip: string, tipo = 'uso'): Promise<number> {
  if (!kv) return 0;
  return Number(await kv.get(await claveUso(ip, tipo))) || 0;
}

export async function sumarUso(ip: string, tipo = 'uso') {
  if (!kv) return;
  const clave = await claveUso(ip, tipo);
  const n = (Number(await kv.get(clave)) || 0) + 1;
  await kv.put(clave, String(n), { expirationTtl: DIA });
}

/** Analiza la URL con Google (móvil y escritorio a la vez), construye el informe y lo guarda en caché. */
export async function analizarConGoogle(url: string): Promise<Informe> {
  const pedir = async (estrategia: 'mobile' | 'desktop') => {
    const r = await fetch(urlPsi(url, estrategia, PSI_SERVER_KEY, CAMPOS_SERVIDOR), { signal: AbortSignal.timeout(100_000) });
    const cuerpo = await r.text();
    if (!r.ok) throw new ErrorAnalisis(mensajeError(r.status, cuerpo), r.status === 429 ? 503 : 502);
    return JSON.parse(cuerpo) as PsiRespuesta;
  };
  let movil: PsiRespuesta;
  let escritorio: PsiRespuesta | null = null;
  try {
    const [m, d] = await Promise.allSettled([pedir('mobile'), pedir('desktop')]);
    if (m.status === 'rejected') throw m.reason;
    movil = m.value;
    if (d.status === 'fulfilled') escritorio = d.value;
  } catch (e) {
    if (e instanceof ErrorAnalisis) throw e;
    throw new ErrorAnalisis('El análisis ha tardado demasiado o no ha podido completarse. Inténtalo de nuevo.', 504);
  }
  const informe = construirInforme(movil, escritorio);
  if (kv) await kv.put(await claveInforme(url), JSON.stringify(informe), { expirationTtl: DIA });
  return informe;
}
