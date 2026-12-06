/**
 * POST /api/contacto/ — recibe el formulario de contacto.
 * Envía un aviso a contact@ (responder contesta al cliente) y una confirmación al cliente.
 * Si viene del analizador, adjunta al aviso el resumen del informe guardado en caché.
 */
import type { APIRoute } from 'astro';
import { normalizarUrl } from '@models/analisis';
import { emailConfirmacion, emailInterno, validarContacto } from '@models/contacto';
import { MENSAJE_ROBOT, informeEnCache, ipDe, sumarUso, usosHoy, verificarHumano } from '@controllers/analisis.controller';
import { brevoActivo, enviarEmail, suscribirNovedades } from '@controllers/brevo.controller';
import { site } from '@models/site';

export const prerender = false;

/** Mensajes por persona y día: de sobra para alguien real, freno para el abuso. */
const LIMITE_CONTACTO = 5;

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

  // Campo trampa: los bots lo rellenan. Se responde «ok» para no darles pistas.
  if (datos.sitio) return json({ ok: true });

  const c = validarContacto(datos);
  if (typeof c === 'string') return json({ error: c }, 400);

  if (!brevoActivo()) return json({ error: `El formulario no está disponible ahora mismo. Escríbenos a ${site.email}.` }, 503);

  const ip = ipDe(request, () => ctx.clientAddress);
  if ((await usosHoy(ip, 'contacto')) >= LIMITE_CONTACTO) {
    return json({ error: `Has enviado varios mensajes hoy. Si es urgente, escríbenos a ${site.email}.` }, 429);
  }

  if (!(await verificarHumano(datos.turnstile, ip))) return json({ error: MENSAJE_ROBOT }, 403);

  // Informe del analizador (solo el guardado por el servidor, nunca el que mande el navegador)
  const url = c.web ? normalizarUrl(c.web) : null;
  const informe = url && c.origen.startsWith('analisis') ? await informeEnCache(url).catch(() => null) : null;

  const interno = emailInterno(c, informe);
  const enviado = await enviarEmail({
    para: { email: site.email, nombre: site.name },
    asunto: interno.asunto,
    html: interno.html,
    responderA: { email: c.email, nombre: c.nombre },
    etiqueta: 'contacto',
  });
  if (!enviado) return json({ error: `No hemos podido enviar tu mensaje. Inténtalo de nuevo o escríbenos a ${site.email}.` }, 502);

  await sumarUso(ip, 'contacto');

  // La confirmación y la suscripción no deben hacer fallar el envío: el mensaje ya nos ha llegado.
  const confirmacion = emailConfirmacion(c);
  const [, suscrito] = await Promise.all([
    enviarEmail({ para: { email: c.email, nombre: c.nombre }, asunto: confirmacion.asunto, html: confirmacion.html, etiqueta: 'contacto-confirmacion' }).catch(() => false),
    c.newsletter ? suscribirNovedades(c.email, 'contacto').catch(() => false) : Promise.resolve(false),
  ]);

  return json({ ok: true, suscrito });
};
