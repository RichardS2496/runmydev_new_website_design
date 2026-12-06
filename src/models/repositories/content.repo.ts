import { getCollection, type CollectionEntry } from 'astro:content';

export type Servicio = CollectionEntry<'servicios'>;
export type Grupo = CollectionEntry<'grupos'>;
export type Proyecto = CollectionEntry<'proyectos'>;
export type Testimonio = CollectionEntry<'testimonios'>;
export type Post = CollectionEntry<'posts'>;

/** Servicios ordenados según `orden`. Única puerta de acceso al contenido de servicios. */
export async function getServicios(): Promise<Servicio[]> {
  const items = await getCollection('servicios');
  return items.sort((a, b) => a.data.orden - b.data.orden);
}

export const servicioHref = (s: Servicio) => `/${s.id}/`;

/** Una página se publica solo cuando su contenido está completo (tiene `h1`). */
export const tienePagina = (e: Servicio | Grupo) => Boolean(e.data.h1);

export async function getGrupos(): Promise<Grupo[]> {
  const items = await getCollection('grupos');
  return items.sort((a, b) => a.data.orden - b.data.orden);
}

export const grupoHref = (g: Grupo) => `/${g.id}/`;

/** Grupos con sus servicios, sin grupos vacíos. */
export async function getGruposConServicios() {
  const [grupos, servicios] = await Promise.all([getGrupos(), getServicios()]);
  return grupos
    .map((grupo) => ({ grupo, servicios: servicios.filter((s) => s.data.grupo === grupo.id) }))
    .filter((g) => g.servicios.length > 0);
}

export async function getProyectos(): Promise<Proyecto[]> {
  const items = await getCollection('proyectos');
  return items.sort((a, b) => a.data.orden - b.data.orden);
}

/** Proyectos marcados como destacados, para la home. */
export async function getProyectosDestacados(): Promise<Proyecto[]> {
  return (await getProyectos()).filter((p) => p.data.destacado);
}

export async function getProyectosDeServicio(servicioId: string): Promise<Proyecto[]> {
  return (await getProyectos()).filter((p) => p.data.servicios.includes(servicioId));
}

export async function getTestimonios(): Promise<Testimonio[]> {
  return getCollection('testimonios');
}

/** Posts publicados, del más reciente al más antiguo. */
export async function getPosts(): Promise<Post[]> {
  const items = await getCollection('posts', (p) => !p.data.borrador);
  return items.sort((a, b) => b.data.fecha.valueOf() - a.data.fecha.valueOf());
}

export const postHref = (p: Post) => `/blog/${p.id}/`;
export const proyectoHref = (p: Proyecto) => `/portafolio/${p.id}/`;

/** Minutos de lectura a 220 palabras por minuto. */
export const minutosLectura = (texto = '') => Math.max(1, Math.round(texto.trim().split(/\s+/).length / 220));
