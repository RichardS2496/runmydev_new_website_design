/**
 * Paso 6 de la calculadora: «recibirlo por email». Validación del lead y emails (cliente e interno).
 * Datos mínimos (RGPD art. 5.1.c): nombre, email y tipo de cliente. Base legal: medidas precontractuales (art. 6.1.b).
 * Las novedades van con una casilla aparte y nunca premarcada (LSSI art. 21).
 */
import { esc, fila, marco, parrafos, PLAZO_RESPUESTA } from '@models/contacto';
import { site } from '@models/site';
import { euros, semanasTexto } from './calcular';
import type { Catalogo, Resultado } from './tipos';

export const TIPOS_CLIENTE = { particular: 'Particular', autonomo: 'Autónomo/a', empresa: 'Empresa' } as const;
export type TipoCliente = keyof typeof TIPOS_CLIENTE;

export interface LeadPresupuesto {
  nombre: string;
  email: string;
  tipoCliente: TipoCliente;
  empresa: string;
  telefono: string;
  mensaje: string;
  newsletter: boolean;
}

const EMAIL_OK = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
const texto = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);

export function validarLead(d: Record<string, unknown>): LeadPresupuesto | string {
  const nombre = texto(d.nombre, 100);
  const email = texto(d.email, 254).toLowerCase();
  const tipoCliente = String(d.tipoCliente ?? '');
  if (nombre.length < 2) return 'Dinos cómo te llamas.';
  if (!EMAIL_OK.test(email)) return 'Revisa el email: ahí te enviaremos el presupuesto.';
  if (!(tipoCliente in TIPOS_CLIENTE)) return 'Indica si eres particular, autónomo o empresa.';
  if (d.privacidad !== true) return 'Necesitamos que aceptes la política de privacidad para enviarte el presupuesto.';
  return {
    nombre,
    email,
    tipoCliente: tipoCliente as TipoCliente,
    empresa: texto(d.empresa, 120),
    telefono: texto(d.telefono, 30).replace(/[^\d+()\s-]/g, ''),
    mensaje: texto(d.mensaje, 3000),
    newsletter: d.newsletter === true,
  };
}

/* ── Emails ───────────────────────────────────────────────────────── */
function tablaPresupuesto(cat: Catalogo, r: Resultado) {
  const nombres = new Map(cat.productos.map((p) => [p.id, p.nombre]));
  const filas = r.desglose
    .map((l) => {
      const esProducto = l.producto && nombres.get(l.producto) === l.concepto;
      return `<tr>
        <td style="padding:7px 0;border-bottom:1px solid #eef2f7;color:${esProducto ? '#0b1a2b' : '#55627a'};${esProducto ? 'font-weight:600' : 'padding-left:14px'}">${esc(l.concepto)}</td>
        <td style="padding:7px 0;border-bottom:1px solid #eef2f7;text-align:right;white-space:nowrap;color:#0b1a2b">${esProducto ? '' : '+ '}${euros(l.precio)}</td>
      </tr>`;
    })
    .join('');
  const rango = r.min === r.max ? euros(r.min) : `${euros(r.min)} – ${euros(r.max)}`;
  const rangoIva = r.min === r.max ? euros(r.minConIva) : `${euros(r.minConIva)} – ${euros(r.maxConIva)}`;
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${filas}</table>
    <div style="margin-top:18px;padding:18px 20px;border-radius:12px;background:#eef6ff;border:1px solid #cfe5ff">
      <div style="font-size:12px;color:#55627a;text-transform:uppercase;letter-spacing:.06em">${r.aMedida ? 'Desde' : 'Precio orientativo'}</div>
      <div style="margin-top:4px;font:600 24px Arial,sans-serif;color:#0b1a2b">${rango} <span style="font:400 14px Arial,sans-serif;color:#55627a">+ IVA</span></div>
      <div style="margin-top:2px;color:#55627a">${rangoIva} IVA incluido</div>
      <div style="margin-top:12px;color:#33383f">Plazo estimado: <strong>${semanasTexto(r.plazo)}</strong></div>
      ${
        r.plan
          ? `<div style="margin-top:4px;color:#33383f">Mantenimiento ${esc(r.plan.nombre)}: <strong>${euros(r.cuotaMensual)}/mes + IVA</strong> (${euros(r.cuotaMensualConIva)} IVA incluido)</div>`
          : `<div style="margin-top:4px;color:#55627a">Sin plan de mantenimiento</div>`
      }
    </div>
    <p style="margin:14px 0 0;font-size:12px;line-height:1.5;color:#8a95a8">${esc(cat.config.textoLegal)}</p>`;
}

export function emailPresupuestoCliente(cat: Catalogo, r: Resultado, lead: LeadPresupuesto, enlace: string) {
  const nombre = lead.nombre.split(/\s+/)[0];
  const asunto = `Tu presupuesto orientativo de RunMyDev`;
  const html = marco(
    `<h1 style="margin:0 0 12px;font:600 22px/1.3 Arial,sans-serif;color:#0b1a2b">Aquí tienes tu presupuesto, ${esc(nombre)}.</h1>
     <p style="margin:0 0 20px">Lo hemos calculado con lo que nos has contado. Una persona del equipo lo revisará y te escribirá en <strong>${PLAZO_RESPUESTA}</strong> para resolver dudas y confirmarte el precio definitivo.</p>
     ${tablaPresupuesto(cat, r)}
     <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:22px"><tr>
       <td style="border-radius:999px;background:#0095ff"><a href="${esc(enlace)}" style="display:inline-block;padding:12px 22px;font:600 14px Arial,sans-serif;color:#ffffff;text-decoration:none">Ver o ajustar mi presupuesto</a></td>
     </tr></table>`,
    `Recibes este email porque lo pediste desde la <a href="${site.url}/presupuesto/" style="color:#0068b8">calculadora de runmydev.com</a>. Si quieres añadir algo, responde a este correo.`,
  );
  return { asunto, html };
}

export function emailPresupuestoInterno(cat: Catalogo, r: Resultado, lead: LeadPresupuesto, enlace: string) {
  const productos = r.productos.map((id) => cat.productos.find((p) => p.id === id)?.nombre ?? id).join(', ');
  const asunto = `Presupuesto: ${lead.nombre}${lead.empresa ? ` (${lead.empresa})` : ''} · ${productos} · ${euros(r.min)}`;
  const html = marco(
    `<h1 style="margin:0 0 16px;font:600 20px Arial,sans-serif;color:#0b1a2b">Nuevo presupuesto desde la calculadora</h1>
     <table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px">
       ${fila('Nombre', esc(lead.nombre))}
       ${fila('Email', `<a href="mailto:${esc(lead.email)}" style="color:#0068b8">${esc(lead.email)}</a>`)}
       ${fila('Tipo', TIPOS_CLIENTE[lead.tipoCliente])}
       ${fila('Empresa', esc(lead.empresa))}
       ${fila('Teléfono', esc(lead.telefono))}
       ${fila('Novedades', lead.newsletter ? 'Sí, ha aceptado recibirlas' : 'No')}
     </table>
     ${lead.mensaje ? `<div style="margin-top:18px;padding:16px 18px;border-left:3px solid #0095ff;background:#f8fafc;color:#0b1a2b">${parrafos(lead.mensaje)}</div>` : ''}
     <div style="margin-top:22px">${tablaPresupuesto(cat, r)}</div>
     <p style="margin-top:14px"><a href="${esc(enlace)}" style="color:#0068b8">Abrir esta configuración en la calculadora →</a></p>`,
    `Responde a este email para contestar directamente a ${esc(lead.nombre)}. Recibido el ${new Date().toLocaleString('es-ES', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Madrid' })}.`,
  );
  return { asunto, html };
}
