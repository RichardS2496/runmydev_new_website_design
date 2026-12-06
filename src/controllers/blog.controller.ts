import {
  getPosts,
  getServicios,
  minutosLectura,
  postHref,
  servicioHref,
  type Post,
} from '@models/repositories/content.repo';
import type { ImageMetadata } from 'astro';

export type TarjetaPost = {
  id: string;
  href: string;
  titulo: string;
  descripcion: string;
  fecha: Date;
  categoria: string;
  minutos: number;
  destacado: boolean;
  portada?: ImageMetadata;
  portadaAlt: string;
};

const fmtFecha = new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
/** «05 dic 2026» */
export const fechaCorta = (d: Date) => fmtFecha.format(d).replace('.', '');

const tarjeta = (p: Post): TarjetaPost => ({
  id: p.id,
  href: postHref(p),
  titulo: p.data.titulo,
  descripcion: p.data.descripcion,
  fecha: p.data.fecha,
  categoria: p.data.categoria,
  minutos: minutosLectura(p.body),
  destacado: p.data.destacado,
  portada: p.data.portada,
  portadaAlt: p.data.portadaAlt ?? '',
});

/** Índice del blog: el destacado más reciente arriba y el resto en lista. */
export async function getBlogData() {
  const posts = (await getPosts()).map(tarjeta);
  const destacado = posts.find((p) => p.destacado) ?? posts[0];
  const categorias = [...new Set(posts.map((p) => p.categoria))];
  return { destacado, resto: posts.filter((p) => p !== destacado), categorias };
}

export async function getRutasPosts() {
  return (await getPosts()).map((post) => ({ params: { slug: post.id }, props: { id: post.id } }));
}

/** Datos de un artículo: el post, sus servicios enlazados y dos artículos más. */
export async function getPostData(id: string) {
  const [posts, servicios] = await Promise.all([getPosts(), getServicios()]);
  const post = posts.find((p) => p.id === id);
  if (!post) throw new Error(`Post no encontrado: ${id}`);
  const enlazados = servicios
    .filter((s) => post.data.servicios.includes(s.id))
    .map((s) => ({ nombre: s.data.nombre, resumen: s.data.resumen, href: servicioHref(s) }));
  const mas = posts
    .filter((p) => p.id !== id)
    .sort((a, b) => Number(b.data.categoria === post.data.categoria) - Number(a.data.categoria === post.data.categoria))
    .slice(0, 2)
    .map(tarjeta);
  return { post, minutos: minutosLectura(post.body), enlazados, mas };
}
