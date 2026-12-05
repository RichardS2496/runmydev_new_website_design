/** Utilidades de presentación de reseñas (Testimonials y ResenaCard). */

/** Longitud máxima del texto en las tarjetas; el resto se lee en «Ver más». */
export const LIMITE_TARJETA = 160;

export const iniciales = (n: string) => n.split(' ').slice(0, 2).map((w) => w[0]).join('');

/** Color de avatar estable por persona, dentro de la paleta de marca */
const tonos = ['#0095FF', '#1FBF8F', '#7C6CF2', '#FF8A3D', '#E0559A', '#0FB5C9'];
export const tono = (n: string) => tonos[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % tonos.length];

export const fuenteNombre = { trustpilot: 'Trustpilot', google: 'Google', directa: 'Cliente directo' } as const;

export const fecha = (f?: string) =>
  f ? new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(new Date(f)) : undefined;

/** Recorta en el último espacio antes del límite, sin dejar puntuación colgando, y añade «…». */
export function extracto(texto: string, limite = LIMITE_TARJETA) {
  const plano = texto.replace(/\s+/g, ' ').trim();
  if (plano.length <= limite) return { texto: plano, recortado: false };
  const corte = plano.slice(0, limite + 1);
  const espacio = corte.lastIndexOf(' ');
  const base = (espacio > limite * 0.6 ? corte.slice(0, espacio) : corte.slice(0, limite)).replace(/[\s.,;:!¡?¿…-]+$/, '');
  return { texto: `${base}…`, recortado: true };
}
