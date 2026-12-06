/**
 * POST /api/analisis/ — analiza una web y devuelve el informe.
 * Sirve la caché si la URL se analizó en las últimas 24 h (no gasta usos) y limita los análisis nuevos por persona y día.
 */
import type { APIRoute } from 'astro';
import { normalizarUrl } from '@models/analisis';
import {
  ErrorAnalisis,
  LIMITE_DIARIO,
  MENSAJE_ROBOT,
  analizarConGoogle,
  informeEnCache,
  ipDe,
  sumarUso,
  usosHoy,
  verificarHumano,
} from '@controllers/analisis.controller';

export const prerender = false;

const json = (cuerpo: object, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export const POST: APIRoute = async (ctx) => {
  const { request } = ctx;
  let datos: Record<string, unknown>;
  try {
    datos = await request.json();
  } catch {
    return json({ error: 'Petición no válida.' }, 400);
  }
  const url = normalizarUrl(String(datos.url || ''));
  if (!url) return json({ error: 'Escribe una dirección válida, por ejemplo «tuempresa.com».' }, 400);

  const ip = ipDe(request, () => ctx.clientAddress);

  const usados = await usosHoy(ip);
  const restantes = (n: number) => Math.max(0, LIMITE_DIARIO - n);

  const enCache = await informeEnCache(url);
  if (enCache) return json({ informe: enCache, cache: true, restantes: restantes(usados) });

  if (usados >= LIMITE_DIARIO) {
    return json(
      {
        error: `Has usado los ${LIMITE_DIARIO} análisis gratuitos de hoy. Vuelve mañana o escríbenos y revisamos tu web nosotros.`,
        limite: true,
        restantes: 0,
      },
      429,
    );
  }

  // Antispam: solo antes de gastar cuota de Google (la caché no lo necesita)
  if (!(await verificarHumano(datos.turnstile, ip))) return json({ error: MENSAJE_ROBOT, robot: true }, 403);

  try {
    const informe = await analizarConGoogle(url);
    // Un análisis bloqueado por la web de destino no cuenta como uso
    if (!informe.bloqueo) await sumarUso(ip);
    return json({ informe, cache: false, restantes: restantes(usados + (informe.bloqueo ? 0 : 1)) });
  } catch (e) {
    const estado = e instanceof ErrorAnalisis ? e.estado : 500;
    const mensaje = e instanceof ErrorAnalisis ? e.message : 'No hemos podido completar el análisis. Inténtalo de nuevo.';
    return json({ error: mensaje }, estado);
  }
};
