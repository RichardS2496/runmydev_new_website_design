/**
 * Motor de la calculadora: funciones puras, sin dependencias.
 * Lo usan la interfaz (precio en vivo), el endpoint (que recalcula: nunca se fía del precio del navegador)
 * y, más adelante, el chatbot del área cliente.
 */
import type { Catalogo, LineaDesglose, PlanId, PlanMantenimiento, Respuesta, Resultado, Seleccion } from './tipos';

const ORDEN_PLAN: Record<PlanId, number> = { esencial: 0, pro: 1, crecimiento: 2 };
const MAX_PRODUCTOS = 6;

const redondear = (n: number, paso: number) => Math.round(n / paso) * paso;
const conIva = (n: number, iva: number) => Math.round(n * (1 + iva) * 100) / 100;

/** El plan más completo de los que recomiendan los productos elegidos. */
export function planRecomendado(cat: Catalogo, ids: string[]): PlanId | null {
  let mejor: PlanId | null = null;
  for (const id of ids) {
    const p = cat.productos.find((x) => x.id === id && x.activo)?.planRecomendado;
    if (p && (mejor === null || ORDEN_PLAN[p] > ORDEN_PLAN[mejor])) mejor = p;
  }
  return mejor;
}

export function calcular(cat: Catalogo, sel: Seleccion): Resultado {
  const { config } = cat;
  const desglose: LineaDesglose[] = [];
  const plazos: [number, number][] = [];
  const vistos = new Set<string>();
  let total = 0;
  let aMedida = false;

  for (const elegido of sel.productos) {
    if (vistos.size >= MAX_PRODUCTOS) break;
    const prod = cat.productos.find((p) => p.id === elegido.id && p.activo);
    if (!prod || vistos.has(prod.id)) continue;
    vistos.add(prod.id);
    aMedida ||= Boolean(prod.aMedida);

    let subtotal = prod.precioBase;
    let semanas = 0;
    desglose.push({ concepto: prod.nombre, producto: prod.id, precio: prod.precioBase });

    for (const preg of prod.preguntas) {
      const r: Respuesta | undefined = elegido.respuestas[preg.id];
      const lineas: LineaDesglose[] = [];
      switch (preg.tipo) {
        case 'unica': {
          const op = preg.opciones.find((o) => o.id === r) ?? preg.opciones[0];
          if (op) {
            lineas.push({ concepto: op.texto, producto: prod.id, precio: op.precio });
            semanas += op.semanasExtra ?? 0;
          }
          break;
        }
        case 'multiple': {
          const ids = new Set(Array.isArray(r) ? r : typeof r === 'string' ? [r] : []);
          for (const op of preg.opciones) {
            if (!ids.has(op.id)) continue;
            lineas.push({ concepto: op.texto, producto: prod.id, precio: op.precio });
            semanas += op.semanasExtra ?? 0;
          }
          break;
        }
        case 'cantidad': {
          const c = preg.cantidad;
          const n = Number(r);
          const valor = Number.isFinite(n) ? Math.min(c.max, Math.max(c.min, Math.round(n))) : (c.porDefecto ?? c.incluidas);
          const extra = Math.max(0, valor - c.incluidas);
          if (extra > 0) lineas.push({ concepto: `${preg.texto}: ${valor}`, producto: prod.id, precio: extra * c.precioUnidad });
          break;
        }
        case 'si_no': {
          if (r === true || r === 'si') {
            lineas.push({ concepto: preg.texto, producto: prod.id, precio: preg.precio });
            semanas += preg.semanasExtra ?? 0;
          }
          break;
        }
      }
      for (const l of lineas) {
        // Las opciones gratuitas no ensucian el desglose
        if (l.precio === 0) continue;
        desglose.push(l);
        subtotal += l.precio;
      }
    }
    total += subtotal;
    plazos.push([prod.plazoSemanas[0] + semanas, prod.plazoSemanas[1] + semanas]);
  }

  const extrasElegidos = new Set(sel.extras);
  if (vistos.size > 0) {
    for (const ex of cat.extras) {
      if (!extrasElegidos.has(ex.id)) continue;
      desglose.push({ concepto: ex.texto, precio: ex.precio });
      total += ex.precio;
      if (ex.semanasExtra) plazos.push([ex.semanasExtra, ex.semanasExtra]);
    }
  }

  // Plazo: el proyecto más largo marca el mínimo; los demás se solapan en parte (la mitad de su duración)
  let plazo: [number, number] = [0, 0];
  if (plazos.length) {
    const porMax = [...plazos].sort((a, b) => b[1] - a[1]);
    const [principal, ...resto] = porMax;
    plazo = [
      Math.max(...plazos.map((p) => p[0])),
      principal[1] + Math.ceil(resto.reduce((s, p) => s + p[1], 0) / 2),
    ];
  }

  const productos = [...vistos];
  const recomendado = planRecomendado(cat, productos);
  const planId = sel.plan === undefined ? recomendado : sel.plan;
  const plan: PlanMantenimiento | null = productos.length && planId ? (cat.planes.find((p) => p.id === planId) ?? null) : null;

  const margen = aMedida ? config.margenRangoAMedida : config.margenRango;
  const min = redondear(total, config.redondeo);
  const max = redondear(total * (1 + margen), config.redondeo);

  return {
    min,
    max,
    minConIva: conIva(min, config.iva),
    maxConIva: conIva(max, config.iva),
    plazo,
    plan,
    planRecomendado: recomendado,
    cuotaMensual: plan?.cuotaMensual ?? 0,
    cuotaMensualConIva: plan ? conIva(plan.cuotaMensual, config.iva) : 0,
    desglose,
    aMedida,
    productos,
  };
}

/* ── Selección ⇄ campos del formulario / URL ───────────────────────────
 * Convención de nombres (la misma en el formulario, la URL y el endpoint):
 *   producto=<id>                 (uno por producto elegido)
 *   q.<producto>.<pregunta>=<valor> (multiple: un par por opción)
 *   extra=<id>
 *   plan=<id> | plan=ninguno
 */
export function seleccionDesdeEntradas(cat: Catalogo, entradas: Iterable<[string, string]>): Seleccion {
  const productos: string[] = [];
  const crudas = new Map<string, string[]>();
  const extras: string[] = [];
  let plan: PlanId | null | undefined;
  let n = 0;

  for (const [k, v] of entradas) {
    if (++n > 400) break; // nadie necesita tantos campos
    const valor = String(v).slice(0, 80);
    if (k === 'producto') {
      const id = cat.alias[valor] ?? valor;
      if (!productos.includes(id)) productos.push(id);
    } else if (k === 'extra') extras.push(valor);
    else if (k === 'plan') plan = valor === 'ninguno' ? null : (cat.planes.find((p) => p.id === valor)?.id ?? undefined);
    else if (k.startsWith('q.')) crudas.set(k, [...(crudas.get(k) ?? []), valor]);
  }

  return {
    productos: productos.map((id) => {
      const prod = cat.productos.find((p) => p.id === id);
      const respuestas: Record<string, Respuesta> = {};
      for (const preg of prod?.preguntas ?? []) {
        const v = crudas.get(`q.${id}.${preg.id}`);
        if (!v) continue;
        if (preg.tipo === 'multiple') respuestas[preg.id] = v;
        else if (preg.tipo === 'cantidad') respuestas[preg.id] = Number(v[0]);
        else if (preg.tipo === 'si_no') respuestas[preg.id] = v[0] === 'si' || v[0] === 'on';
        else respuestas[preg.id] = v[0];
      }
      return { id, respuestas };
    }),
    extras,
    plan,
  };
}

/**
 * Formato «1.200 €» o «1.452,50 €». Se hace a mano porque Intl en es-ES no separa los miles
 * de las cifras de 4 dígitos («1200 €»), y en precios se lee peor.
 */
export function euros(n: number) {
  const [ent, dec] = Math.abs(n).toFixed(Number.isInteger(n) ? 0 : 2).split('.');
  const miles = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${n < 0 ? '−' : ''}${miles}${dec ? `,${dec}` : ''} €`;
}

/** «2–4 semanas» */
export const semanasTexto = ([a, b]: [number, number]) => (a === b ? `${a} ${a === 1 ? 'semana' : 'semanas'}` : `${a}–${b} semanas`);
