/**
 * POST /api/presupuesto/ — paso 6 de la calculadora.
 * Recibe la selección (los mismos campos que el formulario) y los datos del lead, RECALCULA el precio
 * en el servidor (nunca se usa el que manda el navegador) y envía el presupuesto al cliente y el aviso interno.
 * Hasta la fase J no se guarda nada en base de datos: solo se envían los emails.
 */
import type { APIRoute } from 'astro';
import { calcular, seleccionDesdeEntradas } from '@models/presupuesto/calcular';
import { emailPresupuestoCliente, emailPresupuestoInterno, validarLead } from '@models/presupuesto/lead';
import { getCatalogo } from '@models/repositories/presupuesto.repo';
import { MENSAJE_ROBOT, ipDe, sumarUso, usosHoy, verificarHumano } from '@controllers/analisis.controller';
import { brevoActivo, enviarEmail, suscribirNovedades } from '@controllers/brevo.controller';
import { site } from '@models/site';

export const prerender = false;

/** Presupuestos por persona y día */
const LIMITE_PRESUPUESTOS = 5;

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

  if (datos.sitio) return json({ ok: true }); // campo trampa

  const lead = validarLead(datos);
  if (typeof lead === 'string') return json({ error: lead }, 400);

  const entradas = Array.isArray(datos.seleccion)
    ? (datos.seleccion as unknown[]).filter((e): e is [string, string] => Array.isArray(e) && e.length === 2 && typeof e[0] === 'string' && typeof e[1] === 'string')
    : [];
  const cat = getCatalogo();
  const resultado = calcular(cat, seleccionDesdeEntradas(cat, entradas));
  if (!resultado.productos.length) return json({ error: 'Elige al menos un servicio para calcular el presupuesto.' }, 400);

  if (!brevoActivo()) return json({ error: `El envío no está disponible ahora mismo. Escríbenos a ${site.email}.` }, 503);

  const ip = ipDe(request, () => ctx.clientAddress);
  if ((await usosHoy(ip, 'presupuesto')) >= LIMITE_PRESUPUESTOS) {
    return json({ error: `Has pedido varios presupuestos hoy. Si necesitas más, escríbenos a ${site.email}.` }, 429);
  }
  if (!(await verificarHumano(datos.turnstile, ip))) return json({ error: MENSAJE_ROBOT }, 403);

  // Enlace que reabre la misma configuración (solo con los campos que el motor entiende)
  const enlace = `${site.url}/presupuesto/?${new URLSearchParams(entradas.slice(0, 200)).toString()}#resultado`;

  const interno = emailPresupuestoInterno(cat, resultado, lead, enlace);
  const enviado = await enviarEmail({
    para: { email: site.email, nombre: site.name },
    asunto: interno.asunto,
    html: interno.html,
    responderA: { email: lead.email, nombre: lead.nombre },
    etiqueta: 'presupuesto',
  });
  if (!enviado) return json({ error: `No hemos podido enviar el presupuesto. Inténtalo de nuevo o escríbenos a ${site.email}.` }, 502);

  await sumarUso(ip, 'presupuesto');

  const cliente = emailPresupuestoCliente(cat, resultado, lead, enlace);
  const [aCliente, suscrito] = await Promise.all([
    enviarEmail({ para: { email: lead.email, nombre: lead.nombre }, asunto: cliente.asunto, html: cliente.html, etiqueta: 'presupuesto-cliente' }).catch(() => false),
    lead.newsletter ? suscribirNovedades(lead.email, 'presupuesto').catch(() => false) : Promise.resolve(false),
  ]);

  return json({ ok: true, enviadoACliente: aCliente, suscrito });
};
