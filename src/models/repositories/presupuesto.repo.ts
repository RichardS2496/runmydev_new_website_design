/**
 * Catálogo de la calculadora. Etapa 1: `src/content/presupuesto.json`, validado con Zod al compilar.
 * Etapa 2 (fase J): se leerá de Supabase con caché. La interfaz y el motor no cambian, solo este archivo.
 */
import { z } from 'astro/zod';
import datos from '../../content/presupuesto.json';
import type { Catalogo } from '@models/presupuesto/tipos';

const id = z.string().regex(/^[a-z0-9-]+$/);
const plan = z.enum(['esencial', 'pro', 'crecimiento']);
const opcion = z.object({ id, texto: z.string(), precio: z.number().min(0), semanasExtra: z.number().int().min(0).optional() });
const base = { id, texto: z.string(), ayuda: z.string().optional() };

const pregunta = z.discriminatedUnion('tipo', [
  z.object({ ...base, tipo: z.literal('unica'), opciones: z.array(opcion).min(2) }),
  z.object({ ...base, tipo: z.literal('multiple'), opciones: z.array(opcion).min(1) }),
  z.object({
    ...base,
    tipo: z.literal('cantidad'),
    cantidad: z
      .object({ min: z.number().int().min(0), max: z.number().int(), incluidas: z.number().int().min(0), precioUnidad: z.number().min(0), unidad: z.string(), porDefecto: z.number().int().optional() })
      .refine((c) => c.min <= c.max, 'min > max'),
  }),
  z.object({ ...base, tipo: z.literal('si_no'), precio: z.number().min(0), semanasExtra: z.number().int().min(0).optional() }),
]);

const esquema = z
  .object({
    config: z.object({
      iva: z.number().min(0).max(1),
      margenRango: z.number().min(0).max(1),
      margenRangoAMedida: z.number().min(0).max(2),
      redondeo: z.number().int().positive(),
      textoLegal: z.string(),
    }),
    grupos: z.array(z.object({ id: z.enum(['ia', 'soluciones', 'webs', 'otros']), nombre: z.string() })),
    productos: z.array(
      z.object({
        id,
        grupo: z.enum(['ia', 'soluciones', 'webs', 'otros']),
        nombre: z.string(),
        descripcion: z.string().max(140),
        precioBase: z.number().min(0),
        plazoSemanas: z.tuple([z.number().int().positive(), z.number().int().positive()]),
        preguntas: z.array(pregunta),
        planRecomendado: plan.nullable(),
        aMedida: z.boolean().optional(),
        activo: z.boolean(),
        orden: z.number(),
      }),
    ),
    extras: z.array(opcion.extend({ descripcion: z.string().optional() })),
    planes: z.array(z.object({ id: plan, nombre: z.string(), cuotaMensual: z.number().min(0), resumen: z.string(), incluye: z.array(z.string()) })),
    alias: z.record(z.string(), id),
  })
  .superRefine((c, ctx) => {
    const ids = new Set(c.productos.map((p) => p.id));
    if (ids.size !== c.productos.length) ctx.addIssue({ code: 'custom', message: 'Hay ids de producto repetidos' });
    for (const [a, destino] of Object.entries(c.alias)) if (!ids.has(destino)) ctx.addIssue({ code: 'custom', message: `El alias «${a}» apunta a «${destino}», que no existe` });
  });

let cache: Catalogo | null = null;

/** Catálogo validado, con los productos activos ordenados. Un error aquí rompe la compilación (mejor que un precio mal). */
export function getCatalogo(): Catalogo {
  if (cache) return cache;
  const c = esquema.parse(datos) as Catalogo;
  c.productos = c.productos.filter((p) => p.activo).sort((a, b) => a.orden - b.orden);
  return (cache = c);
}
