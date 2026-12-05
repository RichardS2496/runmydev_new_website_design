/** Identidad de marca Run My Dev: única fuente para la guía /marca/. */

export type Color = { nombre: string; hex: string; uso: string; grupo: 'principal' | 'neutro' | 'apoyo' };

export const colores: Color[] = [
  { nombre: 'Run', hex: '#0095FF', grupo: 'principal', uso: 'Color de marca. Chispa grande, botones principales y acentos. No para texto pequeño sobre claro.' },
  { nombre: 'Run tinta', hex: '#0068B8', grupo: 'principal', uso: 'Enlaces y texto azul sobre fondos claros.' },
  { nombre: 'Chispa suave', hex: '#66BFFF', grupo: 'principal', uso: 'Chispa pequeña del logotipo sobre fondos claros. Solo decorativo.' },
  { nombre: 'Run noche', hex: '#2AA6FF', grupo: 'principal', uso: 'Color de marca sobre fondos oscuros.' },
  { nombre: 'Cielo', hex: '#7CC6FF', grupo: 'principal', uso: 'Chispa pequeña y texto azul sobre fondos oscuros.' },
  { nombre: 'Grafito', hex: '#33383F', grupo: 'neutro', uso: 'Texto principal y logotipo sobre claro.' },
  { nombre: 'Pizarra', hex: '#5A6470', grupo: 'neutro', uso: 'Texto secundario sobre claro.' },
  { nombre: 'Niebla', hex: '#EEF3F7', grupo: 'neutro', uso: 'Fondo de página en modo claro.' },
  { nombre: 'Blanco', hex: '#FFFFFF', grupo: 'neutro', uso: 'Superficies y tarjetas en modo claro.' },
  { nombre: 'Noche', hex: '#0B1A2B', grupo: 'neutro', uso: 'Fondo en modo oscuro, icono de app e imagen social.' },
  { nombre: 'Noche superficie', hex: '#12263B', grupo: 'neutro', uso: 'Tarjetas en modo oscuro.' },
  { nombre: 'Menta', hex: '#CCFFF7', grupo: 'apoyo', uso: 'Etiquetas de novedad y estados positivos. Con texto #0B5C52.' },
];

/** Relación de contraste WCAG entre dos colores hex. */
export function contraste(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) =>
      c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

export const nivel = (ratio: number) => (ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA grande' : 'No apto para texto');

export const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ');

export const tipografia = [
  { rol: 'Display (hero)', muestra: 'Pon tu negocio en marcha', peso: 680, shrp: 64, tamano: '58 px', tracking: '−3,5 %' },
  { rol: 'Títulos', muestra: 'Cómo trabajamos', peso: 650, shrp: 40, tamano: '38 px', tracking: '−2 %' },
  { rol: 'Subtítulos', muestra: 'Desarrollo con IA', peso: 650, shrp: 40, tamano: '21 px', tracking: '−2 %' },
  { rol: 'Texto', muestra: 'Recibes un presupuesto por escrito con alcance, plazos y precio.', peso: 400, shrp: 0, tamano: '15–18 px', tracking: '0' },
  { rol: 'Logotipo', muestra: 'runmydev', peso: 640, shrp: 0, tamano: '—', tracking: '−4,5 %' },
];

export const escala = [
  { paso: '−1', px: 13 }, { paso: '0', px: 15 }, { paso: '1', px: 18 }, { paso: '2', px: 21 },
  { paso: '3', px: 26 }, { paso: '4', px: 31 }, { paso: '5', px: 38 }, { paso: '6', px: 46 }, { paso: '7', px: 58 },
];

export const voz = [
  {
    principio: 'Claro antes que ingenioso',
    texto: 'Cada botón dice exactamente qué pasa al pulsarlo.',
    si: 'Calcula tu presupuesto',
    no: '¡Despega ya!',
  },
  {
    principio: 'Cercano y profesional',
    texto: 'Tuteamos y hablamos como un equipo que acompaña, sin jerga innecesaria.',
    si: 'Cuéntanos qué quieres lanzar.',
    no: 'Estimado cliente, cumplimente el formulario adjunto.',
  },
  {
    principio: 'Concreto',
    texto: 'Hablamos de entregables, plazos y resultados que el cliente puede comprobar.',
    si: 'Recibes un presupuesto por escrito con alcance, plazos y precio.',
    no: 'Soluciones integrales de alto valor añadido.',
  },
  {
    principio: 'Sin promesas vacías',
    texto: 'Nada de superlativos ni cifras que no podamos respaldar.',
    si: 'Una web corporativa suele estar lista en tres a seis semanas.',
    no: 'La mejor agencia del mundo, resultados garantizados.',
  },
];

export const descargas = [
  { archivo: 'logo-runmydev.svg', desc: 'Logotipo a color para fondos claros', formato: 'SVG' },
  { archivo: 'logo-runmydev.png', desc: 'Logotipo a color para fondos claros (1600 px)', formato: 'PNG' },
  { archivo: 'logo-runmydev-negativo.svg', desc: 'Logotipo para fondos oscuros', formato: 'SVG' },
  { archivo: 'logo-runmydev-negativo.png', desc: 'Logotipo para fondos oscuros (1600 px)', formato: 'PNG' },
  { archivo: 'logo-runmydev-mono-grafito.svg', desc: 'Monocromo grafito (sellos, documentos en una tinta)', formato: 'SVG' },
  { archivo: 'logo-runmydev-mono-blanco.svg', desc: 'Monocromo blanco (sobre fotografía o color)', formato: 'SVG' },
  { archivo: 'isotipo-chispas.svg', desc: 'Isotipo: las dos chispas', formato: 'SVG' },
  { archivo: 'simbolo-play-chispas.svg', desc: 'Símbolo: play y chispas (favicon e iconos)', formato: 'SVG' },
  { archivo: 'app-icon.svg', desc: 'Icono de app y favicon', formato: 'SVG' },
  { archivo: 'icon-512.png', desc: 'Icono de app 512 px', formato: 'PNG' },
  { archivo: 'avatar-redes.png', desc: 'Avatar para redes sociales (800 px)', formato: 'PNG' },
  { archivo: 'linkedin-perfil.jpg', desc: 'Foto de perfil para LinkedIn (800 × 800)', formato: 'JPG' },
  { archivo: 'linkedin-portada@2x.png', desc: 'Portada de página de empresa en LinkedIn (2256 × 382)', formato: 'PNG' },
  { archivo: 'og-image.png', desc: 'Imagen para compartir enlaces (1200 × 630)', formato: 'PNG' },
];
