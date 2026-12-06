/**
 * Pruebas del motor de la calculadora. Sin dependencias: `npm test` (node:test + strip-types).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import datos from '../src/content/presupuesto.json' with { type: 'json' };
import { calcular, euros, planRecomendado, seleccionDesdeEntradas, semanasTexto } from '../src/models/presupuesto/calcular.ts';
import type { Catalogo } from '../src/models/presupuesto/tipos.ts';

const cat = datos as unknown as Catalogo;
const sel = (entradas: [string, string][]) => calcular(cat, seleccionDesdeEntradas(cat, entradas));

test('sin productos: todo a cero y sin plan', () => {
  const r = sel([['extra', 'seo']]);
  assert.equal(r.min, 0);
  assert.equal(r.max, 0);
  assert.equal(r.plan, null);
  assert.deepEqual(r.desglose, [], 'los extras solos no cuentan');
});

test('producto con respuestas por defecto = precio base', () => {
  const r = sel([['producto', 'web-corporativa']]);
  assert.equal(r.min, 1800);
  assert.equal(r.max, 2070);
  assert.equal(r.minConIva, 2178);
  assert.deepEqual(r.plazo, [3, 5]);
  assert.equal(r.plan?.id, 'esencial');
});

test('opciones, cantidades y sí/no suman', () => {
  const r = sel([
    ['producto', 'chatbot-ia'],
    ['q.chatbot-ia.canales', 'whatsapp'],
    ['q.chatbot-ia.canales', 'email'],
    ['q.chatbot-ia.conocimiento', 'documentos'],
    ['q.chatbot-ia.idiomas', '3'],
  ]);
  // 900 + 400 + 200 + 300 + 2 × 150
  assert.equal(r.min, 2100);
  assert.deepEqual(r.plazo, [3, 5], 'WhatsApp suma una semana');
});

test('las cantidades se limitan al rango del catálogo', () => {
  const r = sel([['producto', 'web-corporativa'], ['q.web-corporativa.paginas', '9999']]);
  assert.equal(r.min, 1800 + 35 * 150);
  const neg = sel([['producto', 'web-corporativa'], ['q.web-corporativa.paginas', '-5']]);
  assert.equal(neg.min, 1800);
});

test('ids desconocidos, opciones inventadas y productos repetidos se ignoran', () => {
  const r = sel([
    ['producto', 'no-existe'],
    ['producto', 'carta-digital'],
    ['producto', 'carta-digital'],
    ['q.carta-digital.pedidos', 'si'],
    ['q.carta-digital.inventada', 'si'],
    ['extra', 'regalo'],
    ['plan', 'platino'],
  ]);
  assert.deepEqual(r.productos, ['carta-digital']);
  assert.equal(r.min, 320 + 600);
  assert.equal(r.plan?.id, 'esencial', 'un plan inventado se trata como el recomendado');
});

test('productos inactivos no cuentan', () => {
  const copia = structuredClone(cat);
  copia.productos.find((p) => p.id === 'reservas')!.activo = false;
  const r = calcular(copia, seleccionDesdeEntradas(copia, [['producto', 'reservas']]));
  assert.equal(r.min, 0);
});

test('alias de servicio → producto', () => {
  const r = sel([['producto', 'diseno-web']]);
  assert.deepEqual(r.productos, ['web-corporativa']);
});

test('plan: el más completo de los recomendados, «ninguno» y elección manual', () => {
  assert.equal(planRecomendado(cat, ['carta-digital', 'chatbot-ia']), 'pro');
  assert.equal(planRecomendado(cat, ['identidad-marca']), null);
  assert.equal(sel([['producto', 'chatbot-ia'], ['plan', 'ninguno']]).plan, null);
  const r = sel([['producto', 'carta-digital'], ['plan', 'crecimiento']]);
  assert.equal(r.cuotaMensual, 149);
  assert.equal(r.cuotaMensualConIva, 180.29);
});

test('varios productos: suma precios y solapa plazos', () => {
  const r = sel([['producto', 'web-corporativa'], ['producto', 'chatbot-ia'], ['extra', 'seo']]);
  assert.equal(r.min, 1800 + 900 + 300);
  assert.deepEqual(r.plazo, [3, 7], '5 semanas + la mitad de 4');
});

test('a medida usa un margen mayor', () => {
  const r = sel([['producto', 'app-a-medida']]);
  assert.equal(r.aMedida, true);
  assert.equal(r.max, 7000);
});

test('tienda: categorías y carga de productos', () => {
  const r = sel([
    ['producto', 'tienda-online'],
    ['q.tienda-online.categorias', '8'],
    ['q.tienda-online.carga', 'importacion'],
  ]);
  assert.equal(r.min, 2800 + 3 * 40 + 600);
  assert.deepEqual(r.plazo, [5, 8], 'la importación suma una semana');
});

test('formato de euros y semanas', () => {
  assert.equal(euros(1200), '1.200 €');
  assert.equal(euros(1452.5), '1.452,50 €');
  assert.equal(euros(39), '39 €');
  assert.equal(semanasTexto([2, 2]), '2 semanas');
  assert.equal(semanasTexto([1, 1]), '1 semana');
  assert.equal(semanasTexto([2, 4]), '2–4 semanas');
});
