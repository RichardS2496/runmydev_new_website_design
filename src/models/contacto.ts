/**
 * Formulario de contacto: opciones, validación y emails (aviso interno y confirmación al cliente).
 * Datos mínimos (RGPD art. 5.1.c): nombre, email y mensaje son obligatorios; el resto, opcional.
 * Base legal: medidas precontractuales a petición del interesado (art. 6.1.b). Novedades: consentimiento aparte.
 */
import type { Informe } from './analisis';
import { site } from './site';

/** Lo que puede necesitar el cliente (orden: IA primero, según el posicionamiento). */
export const NECESIDADES = [
  'Chatbot o asistente con IA',
  'Automatizar tareas',
  'Calculadora de presupuesto',
  'Web nueva o rediseño',
  'Mejorar mi web actual',
  'App o panel a medida',
  'Mantenimiento web',
  'Otra cosa',
] as const;

/** Plazo que se promete al cliente. Cámbialo aquí si cambia vuestro compromiso. */
export const PLAZO_RESPUESTA = '24 horas laborables';

/** De dónde llega el visitante (lo añaden los enlaces del analizador). */
export const ORIGENES: Record<string, string> = {
  'analisis-web': 'Informe del analizador',
  'analisis-bloqueado': 'Analizador: la web bloqueó el análisis',
  'analisis-limite': 'Analizador: límite diario alcanzado',
};

export interface Contacto {
  nombre: string;
  email: string;
  empresa: string;
  web: string;
  necesidades: string[];
  mensaje: string;
  origen: string;
  newsletter: boolean;
}

const EMAIL_OK = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
const texto = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);

/** Valida y limpia lo que llega del navegador. Devuelve el contacto o un mensaje de error. */
export function validarContacto(d: Record<string, unknown>): Contacto | string {
  const nombre = texto(d.nombre, 100);
  const email = texto(d.email, 254).toLowerCase();
  const mensaje = texto(d.mensaje, 5000);
  if (nombre.length < 2) return 'Dinos cómo te llamas.';
  if (!EMAIL_OK.test(email)) return 'Revisa el email: lo necesitamos para responderte.';
  if (mensaje.length < 10) return 'Cuéntanos un poco más en el mensaje (al menos 10 caracteres).';
  if (d.privacidad !== true) return 'Necesitamos que aceptes la política de privacidad para poder responderte.';
  const permitidas = new Set<string>(NECESIDADES);
  const necesidades = Array.isArray(d.necesidades) ? d.necesidades.map(String).filter((n) => permitidas.has(n)) : [];
  const origen = typeof d.origen === 'string' && d.origen in ORIGENES ? d.origen : '';
  return {
    nombre,
    email,
    empresa: texto(d.empresa, 120),
    web: texto(d.web, 300),
    necesidades,
    mensaje,
    origen,
    newsletter: d.newsletter === true,
  };
}

/* ── Emails ───────────────────────────────────────────────────────── */
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const parrafos = (s: string) => esc(s).replace(/\n/g, '<br>');
const COLOR = { bien: '#0b8f7a', mejorable: '#b7791f', mal: '#c9413a', 'sin-datos': '#8a95a8' } as const;

export function marco(contenido: string, pie: string) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f4f7fc">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7fc"><tr><td align="center" style="padding:24px 12px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e3e9f0">
      <tr><td style="padding:22px 32px;background:#05070f;font:600 18px Arial,sans-serif;color:#ffffff">runmydev<span style="color:#0095ff">✦</span></td></tr>
      <tr><td style="padding:28px 32px;font:15px/1.6 Arial,sans-serif;color:#33383f">${contenido}</td></tr>
      <tr><td style="padding:18px 32px;background:#f4f7fc;font:12px/1.5 Arial,sans-serif;color:#8a95a8">${pie}</td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}

export const fila = (k: string, v: string) =>
  v ? `<tr><td style="padding:6px 12px 6px 0;color:#8a95a8;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:6px 0;color:#0b1a2b">${v}</td></tr>` : '';

function resumenInforme(inf: Informe) {
  const notas = inf.areas
    .map((a) => `<span style="display:inline-block;margin:0 6px 6px 0;padding:3px 8px;border-radius:6px;background:#f4f7fc;color:${COLOR[a.veredicto]}">${esc(a.nombre)} <strong>${a.nota ?? '–'}</strong></span>`)
    .join('');
  const problemas = inf.problemas
    .slice(0, 5)
    .map((p) => `<li>${esc(p.titulo.replace(/`/g, ''))} <span style="color:#8a95a8">· ${esc(p.area)}</span></li>`)
    .join('');
  return `
    <div style="margin-top:24px;padding:18px 20px;border-radius:12px;background:#eef6ff;border:1px solid #cfe5ff">
      <div style="font:600 15px Arial,sans-serif;color:#0b1a2b">Su análisis: ${esc(inf.titular)}</div>
      <div style="margin-top:10px;font-size:13px">${notas}</div>
      ${problemas ? `<ol style="margin:10px 0 0;padding-left:20px;font-size:13px">${problemas}</ol>` : ''}
      <a href="${site.url}/analisis-web/?url=${encodeURIComponent(inf.url)}" style="display:inline-block;margin-top:12px;font-size:13px;color:#0068b8">Ver el informe completo →</a>
    </div>`;
}

/** Aviso interno: llega a contact@ y, al responder, se contesta directamente al cliente. */
export function emailInterno(c: Contacto, informe: Informe | null) {
  const asunto = `Nuevo contacto: ${c.nombre}${c.empresa ? ` (${c.empresa})` : ''}${c.necesidades.length ? ` · ${c.necesidades.join(', ')}` : ''}`;
  const html = marco(
    `<h1 style="margin:0 0 16px;font:600 20px Arial,sans-serif;color:#0b1a2b">Nueva solicitud desde la web</h1>
     <table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px">
       ${fila('Nombre', esc(c.nombre))}
       ${fila('Email', `<a href="mailto:${esc(c.email)}" style="color:#0068b8">${esc(c.email)}</a>`)}
       ${fila('Empresa', esc(c.empresa))}
       ${fila('Web', c.web ? `<a href="${esc(c.web)}" style="color:#0068b8">${esc(c.web)}</a>` : '')}
       ${fila('Necesita', esc(c.necesidades.join(', ')))}
       ${fila('Llega desde', esc(ORIGENES[c.origen] ?? 'Formulario de contacto'))}
       ${fila('Novedades', c.newsletter ? 'Sí, ha aceptado recibirlas' : 'No')}
     </table>
     <div style="margin-top:18px;padding:16px 18px;border-left:3px solid #0095ff;background:#f8fafc;color:#0b1a2b">${parrafos(c.mensaje)}</div>
     ${informe && !informe.bloqueo ? resumenInforme(informe) : ''}`,
    `Responde a este email para contestar directamente a ${esc(c.nombre)}. Recibido el ${new Date().toLocaleString('es-ES', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Madrid' })}.`,
  );
  return { asunto, html };
}

/** Confirmación al cliente, con copia de su mensaje. */
export function emailConfirmacion(c: Contacto) {
  const nombre = c.nombre.split(/\s+/)[0];
  const asunto = `Hemos recibido tu mensaje, ${nombre}`;
  const html = marco(
    `<h1 style="margin:0 0 12px;font:600 22px/1.3 Arial,sans-serif;color:#0b1a2b">Gracias, ${esc(nombre)}. Ya lo tenemos.</h1>
     <p style="margin:0 0 12px">Hemos recibido tu mensaje y te responderemos personalmente en un plazo de <strong>${PLAZO_RESPUESTA}</strong>.</p>
     <p style="margin:0 0 20px">Mientras tanto, si quieres hacerte una idea del precio, puedes usar nuestra calculadora.</p>
     <table role="presentation" cellpadding="0" cellspacing="0"><tr>
       <td style="border-radius:999px;background:#0095ff"><a href="${site.url}/presupuesto/" style="display:inline-block;padding:12px 22px;font:600 14px Arial,sans-serif;color:#ffffff;text-decoration:none">Calcular presupuesto</a></td>
     </tr></table>
     <div style="margin-top:26px;font-size:13px;color:#8a95a8">Tu mensaje:</div>
     <div style="margin-top:6px;padding:14px 16px;border-radius:10px;background:#f8fafc;color:#33383f;font-size:14px">${parrafos(c.mensaje)}</div>`,
    `Recibes este email porque nos escribiste desde <a href="${site.url}/contacto/" style="color:#0068b8">runmydev.com</a>. Si quieres añadir algo, responde a este correo.`,
  );
  return { asunto, html };
}
