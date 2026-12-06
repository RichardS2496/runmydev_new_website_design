import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Grupos de servicios, en orden de prioridad comercial. El id es también la URL del hub. */
export const GRUPOS = ['inteligencia-artificial', 'soluciones', 'webs-y-aplicaciones', 'mantenimiento', 'otros'] as const;

const visual = z.enum(['code', 'layout', 'brand', 'ads', 'ai', 'uptime', 'flow', 'calc']);
const bloque = z.object({ titulo: z.string(), texto: z.string() });
const faq = z.object({ pregunta: z.string(), respuesta: z.string() });

/**
 * Servicios: un .md por servicio. El id del archivo es la URL (/diseno-web/, …).
 * La página solo se publica cuando tiene `h1`: así no salen páginas a medio escribir.
 */
const servicios = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/servicios' }),
  schema: z.object({
    nombre: z.string(),
    orden: z.number(),
    grupo: z.enum(GRUPOS),
    tipo: z.enum(['servicio', 'solucion', 'secundario']).default('servicio'),
    nuevo: z.boolean().default(false),
    /** Aparece en el bento de la home */
    destacado: z.boolean().default(false),
    /** Frase corta para tarjetas y bento */
    resumen: z.string().max(140),
    /** Línea del mega menú */
    menu: z.string().max(70),
    visual,
    /** «Elígelo si…»: tabla comparativa del hub */
    cuando: z.string().max(120).optional(),
    // SEO
    keyword: z.string(),
    metaTitle: z.string().max(65),
    metaDescription: z.string().max(160),
    // Página de servicio
    h1: z.string().optional(),
    intro: z.string().optional(),
    /** «¿Te suena?»: el problema del cliente y cómo queda resuelto */
    dolores: z.array(z.object({ antes: z.string(), despues: z.string() })).min(2).max(4).optional(),
    paraQuien: z.array(bloque).min(2).max(4).optional(),
    pilares: z.array(bloque).length(3).optional(),
    incluye: z.array(z.string()).optional(),
    proceso: z.array(bloque).length(4).optional(),
    mantenimiento: z.string().optional(),
    tecnologias: z.array(z.string()).optional(),
    faqs: z.array(faq).optional(),
    /** ids de hasta 3 servicios relacionados */
    relacionados: z.array(z.string()).max(3).optional(),
    /** id del producto en la calculadora (fase D) */
    precioRef: z.string().optional(),
  }),
});

/** Hubs de grupo: la página se publica solo si tiene `h1`. */
const grupos = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/grupos' }),
  schema: z.object({
    nombre: z.string(),
    /** Nombre corto para menú y migas */
    corto: z.string(),
    orden: z.number(),
    resumen: z.string().max(140).optional(),
    visual: visual.optional(),
    keyword: z.string().optional(),
    metaTitle: z.string().max(65).optional(),
    metaDescription: z.string().max(160).optional(),
    h1: z.string().optional(),
    intro: z.string().optional(),
    faqs: z.array(faq).optional(),
  }),
});

const proyectos = defineCollection({
  loader: file('./src/content/proyectos.json'),
  schema: ({ image }) =>
    z.object({
      nombre: z.string(),
      sector: z.string(),
      servicios: z.array(z.string()),
      imagen: image(),
      resumen: z.string(),
      /** Aparece en el bento de la home */
      destacado: z.boolean().default(false),
      orden: z.number(),
    }),
});

const testimonios = defineCollection({
  loader: file('./src/content/testimonios.json'),
  /**
   * Reseñas reales. Los campos opcionales solo se muestran si existen: nunca se inventan
   * notas, fechas ni empresas (Directiva Ómnibus, RDL 24/2021).
   */
  schema: z.object({
    autor: z.string(),
    texto: z.string(),
    /** Código de idioma de la reseña original (es, en, it…) */
    lang: z.string().default('es'),
    fuente: z.enum(['trustpilot', 'google', 'directa']).default('trustpilot'),
    /** Enlace a la reseña original */
    urlFuente: z.url().optional(),
    nota: z.number().int().min(1).max(5).optional(),
    /** AAAA-MM-DD */
    fecha: z.string().optional(),
    empresa: z.string().optional(),
    sector: z.string().optional(),
    /** id del servicio, para filtrar en su página */
    servicio: z.string().optional(),
    /** id del proyecto del portafolio */
    proyecto: z.string().optional(),
    /** Se muestra en grande en la home */
    destacada: z.boolean().default(false),
  }),
});

/** Artículos del blog: un .md por post. El id del archivo es la URL (/blog/<id>/). */
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: ({ image }) =>
    z
      .object({
        titulo: z.string(),
        descripcion: z.string().max(160),
        /**
         * Portada (opcional): ruta relativa al .md, p. ej. `../../assets/blog/mi-post/portada.jpg`.
         * Sin portada se dibuja una ilustración según la categoría. Las imágenes del texto van con
         * Markdown normal (`![alt](../../assets/blog/mi-post/foto.jpg "Pie de foto")`) y Astro las optimiza.
         */
        portada: image().optional(),
        /** Texto alternativo de la portada: obligatorio si hay portada (accesibilidad) */
        portadaAlt: z.string().optional(),
        /** AAAA-MM-DD */
        fecha: z.coerce.date(),
        categoria: z.enum(['Inteligencia artificial', 'Automatización', 'Desarrollo web', 'Mantenimiento', 'Diseño']),
        /** ids de servicios relacionados: enlazan el post con su página de servicio */
        servicios: z.array(z.string()).default([]),
        destacado: z.boolean().default(false),
        borrador: z.boolean().default(false),
      })
      .refine((d) => !d.portada || Boolean(d.portadaAlt), { message: 'Si el post tiene portada, añade portadaAlt', path: ['portadaAlt'] }),
});

export const collections = { servicios, grupos, proyectos, testimonios, posts };
