#!/usr/bin/env node
/**
 * Actualiza las reseñas de Trustpilot (uso previsto: cada ~3 meses).
 *
 *   npm run resenas:actualizar             → descarga, guarda el CSV y actualiza la web
 *   npm run resenas:actualizar -- --solo-csv → solo descarga y guarda el CSV
 *
 * Requiere la variable de entorno FIRECRAWL_API_KEY.
 *
 * Qué hace:
 * 1. Descarga con Firecrawl la página pública de Trustpilot (todas las páginas e idiomas).
 * 2. Lee los datos estructurados que Trustpilot incluye en la página (__NEXT_DATA__).
 * 3. Guarda todas las reseñas en datos/resenas-trustpilot.csv (copia de revisión, con fecha).
 * 4. Fusiona con src/content/testimonios.json:
 *    - conserva lo editado a mano (id, destacada, servicio, proyecto, empresa, sector);
 *    - actualiza autor, texto ORIGINAL, nota, fecha e idioma desde Trustpilot;
 *    - añade las nuevas y retira las que su autor haya borrado en Trustpilot.
 *    No filtra por nota: se muestran todas (lo exige el aviso de la web y la Directiva Ómnibus).
 * 5. Guarda la nota media y el total en src/content/resenas-resumen.json.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const URL_PERFIL = 'https://es.trustpilot.com/review/runmydev.com';
const RUTA_CSV = resolve(RAIZ, 'datos/resenas-trustpilot.csv');
const RUTA_JSON = resolve(RAIZ, 'src/content/testimonios.json');
const RUTA_RESUMEN = resolve(RAIZ, 'src/content/resenas-resumen.json');
const MAX_PAGINAS = 20;
const SOLO_CSV = process.argv.includes('--solo-csv');

const clave = process.env.FIRECRAWL_API_KEY;
if (!clave) {
  console.error('✖ Falta la variable de entorno FIRECRAWL_API_KEY.');
  process.exit(1);
}

/** Descarga el HTML de una URL con Firecrawl. */
async function descargar(url) {
  const res = await fetch('https://api.firecrawl.dev/v2/scrape', {
    method: 'POST',
    headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, formats: ['rawHtml'], onlyMainContent: false, maxAge: 0 }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) {
    throw new Error(`Firecrawl respondió ${res.status}: ${json.error ?? JSON.stringify(json).slice(0, 300)}`);
  }
  return json.data.rawHtml;
}

/** Extrae el JSON de Next.js que Trustpilot incrusta en la página. */
function datosDePagina(html) {
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('No se encontró __NEXT_DATA__: Trustpilot ha cambiado la página.');
  return JSON.parse(m[1]).props.pageProps;
}

const normaliza = (s = '') =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
/** «Mervin José Matos Martínez» y «Mervin Matos» comparten nombre y apellido. */
const mismaPersona = (a, b) => {
  const [na, ...ra] = normaliza(a).split(' ');
  const [nb, ...rb] = normaliza(b).split(' ');
  return na === nb && ra.some((p) => rb.includes(p));
};
const slug = (s) => normaliza(s).replace(/ /g, '-').slice(0, 40);
const csv = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

// ── 1-2. Descarga ──────────────────────────────────────────────────────────
console.log('→ Descargando reseñas de Trustpilot con Firecrawl…');
const reseñas = [];
let resumen = {};
for (let pagina = 1; pagina <= MAX_PAGINAS; pagina++) {
  // Ojo: con «page=1» explícito Trustpilot vuelve a filtrar por idioma; solo se añade a partir de la 2
  const url = `${URL_PERFIL}?languages=all${pagina > 1 ? `&page=${pagina}` : ''}`;
  const props = datosDePagina(await descargar(url));
  if (pagina === 1) {
    const bu = props.businessUnit ?? {};
    resumen = { nota: bu.trustScore, total: bu.numberOfReviews };
  }
  const lote = props.reviews ?? [];
  reseñas.push(...lote);
  const totalPaginas = props.filters?.pagination?.totalPages ?? 1;
  console.log(`  página ${pagina}/${totalPaginas}: ${lote.length} reseñas`);
  if (pagina >= totalPaginas || lote.length === 0) break;
}

const filas = reseñas.map((r) => ({
  idFuente: r.id,
  autor: r.consumer?.displayName?.trim() ?? 'Anónimo',
  titulo: r.title?.trim() ?? '',
  texto: (r.text ?? '').replace(/\s*\n\s*\n\s*/g, '\n').trim(),
  nota: r.rating,
  fecha: (r.dates?.experiencedDate ?? r.dates?.publishedDate ?? '').slice(0, 10),
  publicada: (r.dates?.publishedDate ?? '').slice(0, 10),
  idioma: r.language ?? 'es',
  verificada: Boolean(r.labels?.verification?.isVerified),
  url: `https://es.trustpilot.com/reviews/${r.id}`,
}));

// ── 3. CSV de revisión ─────────────────────────────────────────────────────
await mkdir(dirname(RUTA_CSV), { recursive: true });
const cols = ['idFuente', 'autor', 'titulo', 'texto', 'nota', 'fecha', 'publicada', 'idioma', 'verificada', 'url'];
await writeFile(RUTA_CSV, '﻿' + [cols.join(','), ...filas.map((f) => cols.map((c) => csv(f[c])).join(','))].join('\n') + '\n');
console.log(`✔ ${filas.length} reseñas guardadas en datos/resenas-trustpilot.csv`);
console.log(`  Nota media: ${resumen.nota ?? '¿?'} · Total en Trustpilot: ${resumen.total ?? '¿?'}`);

if (SOLO_CSV) process.exit(0);

// ── 4. Fusión con testimonios.json ─────────────────────────────────────────
const actuales = JSON.parse(await readFile(RUTA_JSON, 'utf8'));
const usados = new Set();
const resultado = filas.map((f) => {
  // Se reconoce por URL; si la reseña aún no la tiene, por autor o por el comienzo del texto
  // (en la web antigua algunos nombres no coinciden con los de Trustpilot)
  const mismoTexto = (t) => normaliza(f.texto).includes(normaliza(t.texto).slice(0, 35));
  const previa = actuales.find(
    (t) => !usados.has(t) && (t.urlFuente === f.url || (!t.urlFuente && (mismaPersona(t.autor, f.autor) || mismoTexto(t)))),
  );
  if (previa) usados.add(previa);
  const manual = previa
    ? Object.fromEntries(['destacada', 'servicio', 'proyecto', 'empresa', 'sector'].filter((k) => k in previa).map((k) => [k, previa[k]]))
    : {};
  return {
    id: previa?.id ?? `${slug(f.autor)}-${f.idFuente.slice(-4)}`,
    autor: f.autor,
    texto: f.texto,
    lang: f.idioma,
    fuente: 'trustpilot',
    urlFuente: f.url,
    nota: f.nota,
    fecha: f.fecha,
    ...manual,
  };
});
// Las reseñas que no vienen de Trustpilot (directas, Google…) se conservan tal cual
const otras = actuales.filter((t) => !usados.has(t) && t.fuente && t.fuente !== 'trustpilot');
const retiradas = actuales.filter((t) => !usados.has(t) && !otras.includes(t));
const final = [...resultado, ...otras].sort((a, b) => (b.fecha ?? '').localeCompare(a.fecha ?? ''));

await writeFile(RUTA_JSON, JSON.stringify(final, null, 2) + '\n');
// ── 5. Resumen ─────────────────────────────────────────────────────────────
await writeFile(RUTA_RESUMEN, JSON.stringify({ ...resumen, actualizado: new Date().toISOString().slice(0, 10) }, null, 2) + '\n');

const nuevas = resultado.length - usados.size;
console.log(`✔ testimonios.json: ${final.length} reseñas (${nuevas} nuevas, ${usados.size} actualizadas, ${retiradas.length} retiradas)`);
if (retiradas.length) console.log('  Retiradas (ya no están en Trustpilot):', retiradas.map((t) => t.autor).join(', '));
console.log('→ Revisa el CSV y los cambios antes de publicar.');
