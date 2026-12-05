import {
  getGrupos,
  getProyectosDestacados,
  getServicios,
  getTestimonios,
  grupoHref,
  servicioHref,
  tienePagina,
} from '@models/repositories/content.repo';
import { homeFaqs } from '@models/faqs';
import type { Servicio } from '@models/repositories/content.repo';

export type BentoItem = {
  id: string;
  nombre: string;
  resumen: string;
  visual: Servicio['data']['visual'];
  nuevo: boolean;
  href: string;
};

/** Reúne todo lo que la vista de inicio necesita. Las páginas no leen el contenido directamente. */
export async function getHomeData() {
  const [servicios, grupos, proyectos, testimonios] = await Promise.all([
    getServicios(),
    getGrupos(),
    getProyectosDestacados(),
    getTestimonios(),
  ]);

  // La celda grande del bento representa todo el grupo de IA y lleva a su hub
  const ia = grupos.find((g) => g.id === 'inteligencia-artificial');
  const iaItem: BentoItem[] =
    ia && tienePagina(ia)
      ? [{ id: 'ia', nombre: ia.data.corto, resumen: ia.data.resumen ?? '', visual: ia.data.visual ?? 'ai', nuevo: true, href: grupoHref(ia) }]
      : [];

  const bento: BentoItem[] = [
    ...iaItem,
    ...servicios
      .filter((s) => s.data.destacado && !(iaItem.length && s.id === 'desarrollo-con-ia'))
      .map((s) => ({
        id: s.id,
        nombre: s.data.nombre,
        resumen: s.data.resumen,
        visual: s.data.visual,
        nuevo: s.data.nuevo,
        href: servicioHref(s),
      })),
  ];

  return { servicios, bento, proyectos, testimonios, faqs: homeFaqs };
}
