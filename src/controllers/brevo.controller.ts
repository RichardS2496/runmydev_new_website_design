/**
 * Brevo (proveedor de email con servidores en la UE): envío de emails transaccionales
 * y alta en la lista de novedades. Solo se usa en el servidor; la clave nunca llega al navegador.
 */
import { BREVO_API_KEY, BREVO_LIST_ID, EMAIL_REMITENTE } from 'astro:env/server';
import { site } from '@models/site';

export const brevoActivo = () => Boolean(BREVO_API_KEY);

const cabeceras = () => ({ 'api-key': BREVO_API_KEY ?? '', 'content-type': 'application/json', accept: 'application/json' });

interface Email {
  para: { email: string; nombre?: string };
  asunto: string;
  html: string;
  responderA?: { email: string; nombre?: string };
  etiqueta: string;
}

/**
 * Versión en texto plano a partir del HTML. Un email solo-HTML puntúa peor en los filtros de spam,
 * así que siempre se envían las dos partes.
 */
export function textoPlano(html: string) {
  return html
    .replace(/<(head|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, txt: string) => {
      const t = txt.replace(/<[^>]+>/g, '').trim();
      return href.startsWith('mailto:') || t === href ? t : `${t} (${href})`;
    })
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|tr|li|ol|ul|table)>/gi, '\n')
    .replace(/<\/td>/gi, ' ')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Envía un email. Devuelve true si Brevo lo aceptó. */
export async function enviarEmail({ para, asunto, html, responderA, etiqueta }: Email): Promise<boolean> {
  if (!BREVO_API_KEY) return false;
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: cabeceras(),
    body: JSON.stringify({
      sender: { name: site.name, email: EMAIL_REMITENTE },
      replyTo: responderA ? { email: responderA.email, name: responderA.nombre || responderA.email } : { email: site.email, name: site.name },
      to: [{ email: para.email, ...(para.nombre && { name: para.nombre }) }],
      subject: asunto,
      htmlContent: html,
      textContent: textoPlano(html),
      tags: [etiqueta],
    }),
  });
  return r.ok;
}

/**
 * Alta en la lista de novedades. Solo con consentimiento expreso (LSSI art. 21 y RGPD art. 6.1.a):
 * quien llama debe haberlo comprobado. Guarda el origen y la fecha del consentimiento.
 */
export async function suscribirNovedades(email: string, origen: string, extra: Record<string, string> = {}): Promise<boolean> {
  if (!BREVO_API_KEY || !BREVO_LIST_ID) return false;
  const alta = (conAtributos: boolean) =>
    fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: cabeceras(),
      body: JSON.stringify({
        email,
        listIds: [BREVO_LIST_ID],
        updateEnabled: true,
        ...(conAtributos && { attributes: { ORIGEN: origen, CONSENTIMIENTO_FECHA: new Date().toISOString().slice(0, 10), ...extra } }),
      }),
    });
  let r = await alta(true);
  if (r.status === 400) r = await alta(false); // por si algún atributo no existe en Brevo
  return r.ok || r.status === 204;
}
