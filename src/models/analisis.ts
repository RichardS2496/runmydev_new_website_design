/**
 * Análisis web gratuito: lee la respuesta de Google PageSpeed Insights (Lighthouse) y la convierte
 * en un informe en lenguaje llano: notas por área, veredicto, métricas, problemas y capturas.
 * El análisis corre en el servidor (/api/analisis/), que limita los usos diarios y guarda una caché.
 */

export type Veredicto = 'bien' | 'mejorable' | 'mal' | 'sin-datos';
export type ClaveArea = 'rendimiento' | 'seo' | 'accesibilidad' | 'practicas' | 'ux' | 'diseno';

export interface Area {
  clave: ClaveArea;
  nombre: string;
  nota: number | null; // 0–100
  veredicto: Veredicto;
  resumen: string;
  derivada: boolean; // true = calculada por nosotros a partir de señales técnicas
}
export interface Metrica {
  nombre: string;
  valor: string;
  estado: Veredicto;
}
export interface Problema {
  titulo: string;
  area: string;
  valor?: string;
}
export interface Informe {
  url: string;
  fecha: string;
  areas: Area[];
  notaEscritorio: number | null; // rendimiento en escritorio
  metricas: Metrica[];
  campo: Metrica[]; // datos de usuarios reales (Chrome UX Report), si los hay
  problemas: Problema[];
  capturas: { movil?: string; escritorio?: string };
  necesitaMejora: boolean;
  titular: string;
  conclusion: string;
  /** La web respondió con un error (p. ej. 403 de un sistema antibots): el análisis no refleja la web real */
  bloqueo: { estado: number | null } | null;
}

/* ── Respuesta de PageSpeed (solo lo que usamos) ─────────────────────── */
interface PsiAudit {
  title?: string;
  score?: number | null;
  scoreDisplayMode?: string;
  displayValue?: string;
  details?: { data?: string };
}
interface PsiCategoria {
  score?: number | null;
  auditRefs?: { id: string; weight?: number }[];
}
export interface PsiRespuesta {
  lighthouseResult?: {
    finalUrl?: string;
    fetchTime?: string;
    categories?: Record<string, PsiCategoria>;
    audits?: Record<string, PsiAudit>;
  };
  loadingExperience?: {
    metrics?: Record<string, { percentile?: number; category?: string }>;
  };
}

/* ── Utilidades ──────────────────────────────────────────────────────── */

/** Normaliza lo que escribe el usuario («miweb.com» → «https://miweb.com/»). Devuelve null si no es válida. */
export function normalizarUrl(entrada: string): string | null {
  let t = (entrada || '').trim();
  if (!t) return null;
  if (!/^https?:\/\//i.test(t)) t = `https://${t}`;
  try {
    const u = new URL(t);
    if (!/^https?:$/.test(u.protocol)) return null;
    if (!u.hostname.includes('.') || u.hostname.endsWith('.')) return null;
    if (/^(localhost|127\.|10\.|192\.168\.|0\.)/.test(u.hostname)) return null;
    u.hash = '';
    return u.toString();
  } catch {
    return null;
  }
}

export const CAMPOS_SERVIDOR = [
  // Google no admite comodines sobre `audits` (es un mapa): se pide el bloque entero (~250 KB)
  'lighthouseResult/finalUrl',
  'lighthouseResult/fetchTime',
  'lighthouseResult/categories/*/score',
  'lighthouseResult/categories/*/auditRefs(id,weight)',
  'lighthouseResult/audits',
  'loadingExperience/metrics',
].join(',');

/** URL de la API de PageSpeed. `campos` reduce la respuesta (útil en el servidor). */
export function urlPsi(url: string, estrategia: 'mobile' | 'desktop', clave?: string, campos?: string) {
  const p = new URLSearchParams({ url, strategy: estrategia, locale: 'es' });
  for (const c of ['performance', 'seo', 'accessibility', 'best-practices']) p.append('category', c);
  if (clave) p.set('key', clave);
  if (campos) p.set('fields', campos);
  return `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${p}`;
}

/** Traduce los errores de la API a mensajes para el usuario. */
export function mensajeError(estado: number, cuerpo: string): string {
  if (estado === 429) return 'Hemos alcanzado el límite de análisis por ahora. Vuelve a intentarlo en unos minutos.';
  if (/FAILED_DOCUMENT_REQUEST|ERRORED_DOCUMENT_REQUEST|DNS_FAILURE|NO_FCP|NOT_HTML|INVALID_URL/i.test(cuerpo))
    return 'No hemos podido abrir esa web. Revisa que la dirección sea correcta y que la página esté publicada.';
  if (estado === 400) return 'Esa dirección no parece válida. Prueba con algo como «tuempresa.com».';
  return 'El servicio de análisis no ha respondido. Inténtalo de nuevo en un momento.';
}

const veredictoDe = (nota: number | null): Veredicto =>
  nota == null ? 'sin-datos' : nota >= 90 ? 'bien' : nota >= 50 ? 'mejorable' : 'mal';

const pct = (s: number | null | undefined) => (typeof s === 'number' ? Math.round(s * 100) : null);

const NOMBRES: Record<ClaveArea, string> = {
  rendimiento: 'Rendimiento',
  seo: 'SEO',
  accesibilidad: 'Accesibilidad',
  practicas: 'Seguridad y buenas prácticas',
  ux: 'Experiencia de usuario',
  diseno: 'Diseño (señales técnicas)',
};

const TEXTOS: Record<ClaveArea, Record<Exclude<Veredicto, 'sin-datos'>, string>> = {
  rendimiento: {
    bien: 'Tu web carga rápido en móvil.',
    mejorable: 'Carga aceptable, pero hay margen para ganar velocidad en móvil.',
    mal: 'Carga lenta en móvil: muchos visitantes se irán antes de verla.',
  },
  seo: {
    bien: 'Google puede leer e indexar tu web sin problemas técnicos.',
    mejorable: 'Hay detalles técnicos de SEO que te restan visibilidad en Google.',
    mal: 'Fallos de SEO básicos que dificultan aparecer en Google.',
  },
  accesibilidad: {
    bien: 'La mayoría de personas puede usar tu web sin barreras.',
    mejorable: 'Hay barreras de accesibilidad: contraste, etiquetas o tamaños.',
    mal: 'Barreras importantes: parte de tus visitantes no podrá usarla bien.',
  },
  practicas: {
    bien: 'Técnicamente sana y segura.',
    mejorable: 'Hay avisos técnicos o de seguridad que conviene revisar.',
    mal: 'Errores técnicos o de seguridad que restan confianza.',
  },
  ux: {
    bien: 'Navegación estable y cómoda en el móvil.',
    mejorable: 'La experiencia en móvil tiene fricciones: esperas, saltos o botones pequeños.',
    mal: 'La experiencia en móvil es incómoda y puede costarte clientes.',
  },
  diseno: {
    bien: 'Imágenes, contraste y maquetación cumplen lo esencial.',
    mejorable: 'Imágenes, contraste o maquetación mejorables.',
    mal: 'Imágenes pesadas, contraste pobre o maquetación inestable.',
  },
};

/** Áreas que no da Lighthouse y calculamos con sus auditorías: [id, peso] */
const DERIVADAS: Record<'ux' | 'diseno', [string, number][]> = {
  ux: [
    ['largest-contentful-paint', 2],
    ['cumulative-layout-shift', 2],
    ['total-blocking-time', 2],
    ['viewport', 1],
    ['target-size', 1],
    ['font-size', 1],
    ['color-contrast', 1],
  ],
  diseno: [
    ['color-contrast', 2],
    ['cumulative-layout-shift', 1],
    ['image-aspect-ratio', 1],
    ['image-size-responsive', 1],
    ['unsized-images', 1],
    ['modern-image-formats', 1],
    ['uses-responsive-images', 1],
    ['uses-optimized-images', 1],
    ['viewport', 1],
  ],
};

const CATEGORIAS: [ClaveArea, string][] = [
  ['rendimiento', 'performance'],
  ['seo', 'seo'],
  ['accesibilidad', 'accessibility'],
  ['practicas', 'best-practices'],
];

const puntuable = (a?: PsiAudit) =>
  !!a && typeof a.score === 'number' && !['notApplicable', 'informative', 'manual', 'error'].includes(a.scoreDisplayMode || '');

function area(clave: ClaveArea, nota: number | null, derivada = false): Area {
  const v = veredictoDe(nota);
  return {
    clave,
    nombre: NOMBRES[clave],
    nota,
    veredicto: v,
    resumen: v === 'sin-datos' ? 'Sin datos suficientes para valorarlo.' : TEXTOS[clave][v],
    derivada,
  };
}

function fmtCampo(id: string, p?: number) {
  if (p == null) return '—';
  if (id === 'CUMULATIVE_LAYOUT_SHIFT_SCORE') return (p / 100).toLocaleString('es-ES', { maximumFractionDigits: 2 });
  return p >= 1000 ? `${(p / 1000).toFixed(1).replace('.', ',')} s` : `${p} ms`;
}
const ESTADO_CAMPO: Record<string, Veredicto> = { FAST: 'bien', AVERAGE: 'mejorable', SLOW: 'mal' };

/** Construye el informe a partir de la respuesta móvil (y, si la hay, la de escritorio). */
export function construirInforme(movil: PsiRespuesta, escritorio?: PsiRespuesta | null): Informe {
  const lr = movil.lighthouseResult || {};
  const cats = lr.categories || {};
  const audits = lr.audits || {};

  const areas: Area[] = CATEGORIAS.map(([clave, id]) => area(clave, pct(cats[id]?.score)));
  for (const clave of ['ux', 'diseno'] as const) {
    let suma = 0;
    let pesos = 0;
    for (const [id, peso] of DERIVADAS[clave]) {
      const a = audits[id];
      if (puntuable(a)) {
        suma += (a.score as number) * peso;
        pesos += peso;
      }
    }
    areas.push(area(clave, pesos >= 3 ? Math.round((suma / pesos) * 100) : null, true));
  }

  const metricas: Metrica[] = [
    ['first-contentful-paint', 'Primer contenido visible'],
    ['largest-contentful-paint', 'Contenido principal visible'],
    ['total-blocking-time', 'Tiempo de bloqueo'],
    ['cumulative-layout-shift', 'Saltos de diseño'],
    ['speed-index', 'Índice de velocidad'],
  ]
    .filter(([id]) => audits[id]?.displayValue)
    .map(([id, nombre]) => ({
      nombre,
      valor: audits[id].displayValue as string,
      estado: veredictoDe(pct(audits[id].score)),
    }));

  const m = movil.loadingExperience?.metrics || {};
  const campo: Metrica[] = [
    ['LARGEST_CONTENTFUL_PAINT_MS', 'Carga real (LCP)'],
    ['INTERACTION_TO_NEXT_PAINT', 'Respuesta a clics (INP)'],
    ['CUMULATIVE_LAYOUT_SHIFT_SCORE', 'Estabilidad real (CLS)'],
  ]
    .filter(([id]) => m[id]?.percentile != null)
    .map(([id, nombre]) => ({ nombre, valor: fmtCampo(id, m[id].percentile), estado: ESTADO_CAMPO[m[id].category || ''] || 'sin-datos' }));

  // Problemas: auditorías suspendidas, ordenadas por impacto.
  // Fuera las métricas (ya salen arriba) y los «insights» sin ahorro concreto, que son solo diagnóstico.
  const METRICAS = new Set(['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index', 'interactive', 'max-potential-fid']);
  const esProblema = (id: string, a: PsiAudit) => !METRICAS.has(id) && !(id.endsWith('-insight') && !a.displayValue);
  const vistos = new Set<string>();
  const candidatos: { p: Problema; impacto: number }[] = [];
  for (const [clave, id] of CATEGORIAS) {
    for (const ref of cats[id]?.auditRefs || []) {
      const a = audits[ref.id];
      if (vistos.has(ref.id) || !a?.title || !puntuable(a) || !esProblema(ref.id, a) || (a.score as number) >= 0.9) continue;
      vistos.add(ref.id);
      const peso = ref.weight && ref.weight > 0 ? ref.weight : clave === 'rendimiento' ? 2 : 1;
      candidatos.push({
        p: { titulo: a.title, area: NOMBRES[clave], valor: a.displayValue },
        impacto: (1 - (a.score as number)) * peso,
      });
    }
  }
  const problemas = candidatos.sort((a, b) => b.impacto - a.impacto).slice(0, 10).map((c) => c.p);

  const necesitan = areas.filter((a) => a.veredicto === 'mal');
  const mejorables = areas.filter((a) => a.veredicto === 'mejorable');
  const lista = (xs: Area[]) => {
    const n = xs.map((a) => a.nombre.replace(' (señales técnicas)', '').replace(/^(?!SEO)\p{Lu}/u, (c) => c.toLowerCase()));
    return n.length > 1 ? `${n.slice(0, -1).join(', ')} y ${n[n.length - 1]}` : n[0];
  };
  let titular: string;
  let conclusion: string;
  if (necesitan.length) {
    titular = 'Tu web necesita una mejora';
    conclusion = `Los puntos más urgentes están en ${lista(necesitan)}.${mejorables.length ? ` También hay margen en ${lista(mejorables)}.` : ''} Son problemas que se notan en las visitas y en Google, y la mayoría tiene arreglo.`;
  } else if (mejorables.length >= 2) {
    titular = 'Tu web funciona, pero puede rendir más';
    conclusion = `No hay fallos graves, aunque hay margen de mejora en ${lista(mejorables)}. Pulir estos puntos suele traducirse en más contactos.`;
  } else {
    titular = 'Tu web está en buena forma';
    conclusion = mejorables.length
      ? `Solo vemos margen de mejora en ${lista(mejorables)}. Con un mantenimiento regular seguirá así.`
      : 'No detectamos problemas relevantes. Con un mantenimiento regular seguirá así.';
  }

  // Bloqueo: Lighthouse no recibió la página real (código HTTP de error, normalmente un antibots)
  const http = audits['http-status-code'];
  const bloqueo = http && http.score === 0 ? { estado: Number(http.displayValue) || null } : null;
  if (bloqueo) {
    titular = 'La web ha bloqueado el análisis';
    conclusion = `La web de destino ha rechazado nuestra visita${bloqueo.estado ? ` (código ${bloqueo.estado})` : ''}, seguramente por un sistema de protección contra bots. Sin acceso no podemos medirla, así que no te mostramos notas que no serían reales.`;
  }

  const er = escritorio?.lighthouseResult;
  return {
    url: lr.finalUrl || '',
    fecha: lr.fetchTime || new Date().toISOString(),
    areas,
    notaEscritorio: pct(er?.categories?.performance?.score),
    metricas,
    campo,
    problemas,
    capturas: {
      movil: audits['final-screenshot']?.details?.data,
      escritorio: er?.audits?.['final-screenshot']?.details?.data,
    },
    necesitaMejora: !bloqueo && (necesitan.length > 0 || mejorables.length >= 2),
    titular,
    conclusion,
    bloqueo,
  };
}
