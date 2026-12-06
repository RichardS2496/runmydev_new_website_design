/** Email HTML del informe de análisis web (tablas y estilos en línea para que se vea bien en cualquier gestor). */
import type { Informe, Veredicto } from './analisis';
import { site } from './site';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const texto = (s: string) => esc(s).replace(/`([^`]+)`/g, '<code style="font-family:monospace;background:#eef3f8;padding:0 4px;border-radius:3px">$1</code>');

const COLOR: Record<Veredicto, string> = { bien: '#0b8f7a', mejorable: '#b7791f', mal: '#c9413a', 'sin-datos': '#8a95a8' };
const ETIQUETA: Record<Veredicto, string> = { bien: 'Bien', mejorable: 'Mejorable', mal: 'Necesita mejora', 'sin-datos': 'Sin datos' };

export function asuntoInforme(inf: Informe) {
  const host = new URL(inf.url).hostname.replace(/^www\./, '');
  return `Análisis de ${host}: ${inf.titular.toLowerCase()}`;
}

export function htmlInforme(inf: Informe, urlInforme: string) {
  const host = new URL(inf.url).hostname.replace(/^www\./, '');
  const urlContacto = `${site.url}/contacto/?${new URLSearchParams({ web: inf.url, origen: 'analisis-web' })}`;
  const fecha = new Date(inf.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

  const filas = inf.areas
    .map(
      (a) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #e3e9f0;vertical-align:top;width:56px">
          <div style="width:44px;height:44px;line-height:44px;border-radius:50%;text-align:center;font:600 15px Arial,sans-serif;color:#fff;background:${COLOR[a.veredicto]}">${a.nota ?? '–'}</div>
        </td>
        <td style="padding:12px 0 12px 12px;border-bottom:1px solid #e3e9f0;font:14px/1.45 Arial,sans-serif;color:#33383f">
          <strong style="color:#0b1a2b">${esc(a.nombre)}</strong>
          <span style="margin-left:6px;font-size:12px;color:${COLOR[a.veredicto]}">● ${ETIQUETA[a.veredicto]}</span><br>${esc(a.resumen)}
        </td>
      </tr>`,
    )
    .join('');

  const problemas = inf.problemas.length
    ? `<h2 style="margin:28px 0 8px;font:600 17px Arial,sans-serif;color:#0b1a2b">Lo primero que arreglaríamos</h2>
       <ol style="margin:0;padding-left:20px;font:14px/1.6 Arial,sans-serif;color:#33383f">
         ${inf.problemas.slice(0, 6).map((p) => `<li>${texto(p.titulo)} <span style="color:#8a95a8">· ${esc(p.area)}</span></li>`).join('')}
       </ol>`
    : '';

  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(asuntoInforme(inf))}</title></head>
<body style="margin:0;padding:0;background:#f4f7fc">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7fc"><tr><td align="center" style="padding:24px 12px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e3e9f0">
      <tr><td style="padding:28px 32px;background:#05070f">
        <div style="font:600 18px Arial,sans-serif;color:#ffffff">runmydev<span style="color:#0095ff">✦</span></div>
        <div style="margin-top:18px;font:12px Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#9da7ba">Análisis web · ${esc(host)} · ${esc(fecha)}</div>
        <h1 style="margin:8px 0 0;font:600 24px/1.25 Arial,sans-serif;color:#dbe8f8">${esc(inf.titular)}</h1>
        <p style="margin:10px 0 0;font:15px/1.55 Arial,sans-serif;color:#9da7ba">${esc(inf.conclusion)}</p>
      </td></tr>
      <tr><td style="padding:12px 32px 28px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${filas}</table>
        ${inf.notaEscritorio != null ? `<p style="margin:12px 0 0;font:13px Arial,sans-serif;color:#55627a">Rendimiento en escritorio: <strong>${inf.notaEscritorio}/100</strong>. Las notas principales son de la versión móvil, la que usa Google para posicionarte.</p>` : ''}
        ${problemas}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;border-radius:12px;background:#eef6ff;border:1px solid #cfe5ff"><tr><td style="padding:22px 24px">
          <div style="font:600 18px/1.3 Arial,sans-serif;color:#0b1a2b">${inf.necesitaMejora ? '¿Lo arreglamos por ti?' : '¿Quieres que siga así?'}</div>
          <p style="margin:8px 0 16px;font:14px/1.55 Arial,sans-serif;color:#33383f">${inf.necesitaMejora ? 'Revisamos tu informe sin coste y te enviamos un plan con lo que cambiaríamos, cuánto cuesta y cuánto tarda. Presupuesto cerrado y por escrito, sin compromiso.' : 'Con nuestro mantenimiento mensual tu web se mantiene rápida, segura y actualizada, y repetimos este análisis cada mes.'} También puedes <strong>responder a este email</strong>: te contestamos nosotros.</p>
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td style="border-radius:999px;background:#0095ff"><a href="${esc(urlContacto)}" style="display:inline-block;padding:12px 22px;font:600 14px Arial,sans-serif;color:#ffffff;text-decoration:none">Quiero mejorar mi web</a></td>
            <td style="width:10px"></td>
            <td style="border-radius:999px;border:1px solid #c9d6e6;background:#ffffff"><a href="${esc(urlInforme)}" style="display:inline-block;padding:11px 20px;font:600 14px Arial,sans-serif;color:#0b1a2b;text-decoration:none">Ver el informe completo</a></td>
          </tr></table>
        </td></tr></table>
        <p style="margin:24px 0 0;font:12px/1.5 Arial,sans-serif;color:#8a95a8">Datos obtenidos con Google PageSpeed Insights (Lighthouse) en el momento del análisis; pueden variar entre mediciones. «Experiencia de usuario» y «Diseño» son valoraciones orientativas a partir de señales técnicas.</p>
      </td></tr>
      <tr><td style="padding:18px 32px;background:#f4f7fc;font:12px/1.5 Arial,sans-serif;color:#8a95a8">
        Recibes este email porque pediste el informe en <a href="${site.url}/analisis-web/" style="color:#0068b8">runmydev.com</a>. ¿Dudas? Responde a este correo o escribe a ${site.email}.
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}
