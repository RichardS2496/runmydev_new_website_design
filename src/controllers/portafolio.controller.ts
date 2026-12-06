import {
  getProyectos,
  getServicios,
  proyectoHref,
  servicioHref,
  type Proyecto,
} from '@models/repositories/content.repo';

/** Portafolio: proyectos con el nombre legible de sus servicios. */
export async function getPortafolioData() {
  const [proyectos, servicios] = await Promise.all([getProyectos(), getServicios()]);
  const nombre = Object.fromEntries(servicios.map((s) => [s.id, s.data.nombre]));
  const href = Object.fromEntries(servicios.map((s) => [s.id, servicioHref(s)]));
  const usados = [...new Set(proyectos.flatMap((p) => p.data.servicios))];
  return {
    proyectos,
    filtros: usados.map((id) => ({ id, nombre: nombre[id] ?? id })),
    nombre,
    href,
  };
}

export async function getRutasProyectos() {
  return (await getProyectos()).map((p) => ({ params: { id: p.id }, props: { id: p.id } }));
}

export async function getProyectoData(id: string) {
  const { proyectos, nombre, href } = await getPortafolioData();
  const i = proyectos.findIndex((p) => p.id === id);
  if (i < 0) throw new Error(`Proyecto no encontrado: ${id}`);
  const proyecto = proyectos[i];
  const siguiente: Proyecto = proyectos[(i + 1) % proyectos.length];
  return {
    proyecto,
    indice: i + 1,
    total: proyectos.length,
    servicios: proyecto.data.servicios.map((s) => ({ id: s, nombre: nombre[s] ?? s, href: href[s] })),
    siguiente: { nombre: siguiente.data.nombre, sector: siguiente.data.sector, href: proyectoHref(siguiente) },
  };
}
