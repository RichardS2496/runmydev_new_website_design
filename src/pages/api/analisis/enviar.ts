/**
 * POST /api/analisis/enviar — envía el informe por email y, solo con consentimiento expreso,
 * suscribe el email a la lista de novedades de Brevo.
 * El informe se genera aquí (no se fía del navegador), así nadie puede usar el endpoint para enviar contenido propio.
 */
import type { APIRoute } from 'astro';
import { normalizarUrl } from '@models/analisis';
import { ErrorAnalisis, MENSAJE_ROBOT, analizarConGoogle, informeEnCache, ipDe, verificarHumano } from '@controllers/analisis.controller';
import { brevoActivo, enviarEmail, suscribirNovedades } from '@controllers/brevo.controller';
import { asuntoInforme, htmlInforme } from '@models/analisis-email';
import { site } from '@models/site';

export const prerender = false;

const json = (cuerpo: object, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

const EMAIL_OK = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;

export const POST: APIRoute = async (ctx) => {
  const { request } = ctx;
  let datos: Record<string, unknown>;
  try {
    datos = await request.json();
  } catch {
    return json({ error: 'Petición no válida.' }, 400);
  }

  // Campo trampa: los bots lo rellenan
  if (datos.web2) return json({ ok: true, suscrito: false });

  const email = String(datos.email || '').trim().toLowerCase();
  const url = normalizarUrl(String(datos.url || ''));
  if (!EMAIL_OK.test(email) || email.length > 254) return json({ error: 'Revisa el email.' }, 400);
  if (!url) return json({ error: 'La dirección de la web no es válida.' }, 400);
  if (datos.privacidad !== true) return json({ error: 'Necesitamos que aceptes la política de privacidad.' }, 400);
  const newsletter = datos.newsletter === true;

  if (!brevoActivo()) return json({ error: 'El envío por email todavía no está activado. Puedes descargar el informe en PDF.' }, 503);

  // Antispam
  if (!(await verificarHumano(datos.turnstile, ipDe(request, () => ctx.clientAddress)))) return json({ error: MENSAJE_ROBOT }, 403);

  // El informe sale de la caché del servidor (lo normal: se acaba de analizar) o se genera de nuevo.
  // Nunca se usa contenido enviado por el navegador.
  let informe;
  try {
    informe = (await informeEnCache(url)) ?? (await analizarConGoogle(url));
  } catch (e) {
    return json({ error: e instanceof ErrorAnalisis ? e.message : 'No hemos podido generar el informe. Inténtalo de nuevo.' }, 502);
  }
  if (informe.bloqueo) return json({ error: 'Esta web ha bloqueado el análisis, así que no hay informe que enviar.' }, 400);

  const urlInforme = `${site.url}/analisis-web/?url=${encodeURIComponent(url)}`;
  const enviado = await enviarEmail({ para: { email }, asunto: asuntoInforme(informe), html: htmlInforme(informe, urlInforme), etiqueta: 'analisis-web' });
  if (!enviado) return json({ error: 'No hemos podido enviar el email. Inténtalo más tarde o descarga el PDF.' }, 502);

  // Suscripción a novedades: solo con la casilla marcada (LSSI art. 21 y RGPD art. 6.1.a)
  const suscrito = newsletter ? await suscribirNovedades(email, 'analisis-web', { WEB_ANALIZADA: url }) : false;

  return json({ ok: true, suscrito });
};
