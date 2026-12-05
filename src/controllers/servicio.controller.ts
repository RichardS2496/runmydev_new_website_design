import {
  getGrupos,
  getProyectosDeServicio,
  getServicios,
  getTestimonios,
  grupoHref,
  servicioHref,
  tienePagina,
  type Grupo,
  type Servicio,
} from '@models/repositories/content.repo';

export type Miga = { nombre: string; href: string };

/** Dos reseñas en español; primero las del propio servicio, si las hay. */
async function getTestimoniosEs(servicioId?: string) {
  const es = (await getTestimonios()).filter((t) => t.data.lang === 'es');
  const propias = es.filter((t) => t.data.servicio === servicioId);
  return [...propias, ...es.filter((t) => !propias.includes(t))].slice(0, 2);
}

/** Rutas de servicios y hubs con contenido completo. */
export async function getRutasServicios() {
  const [servicios, grupos] = await Promise.all([getServicios(), getGrupos()]);
  return [
    ...grupos.filter(tienePagina).map((g) => ({ params: { slug: g.id }, props: { tipo: 'grupo' as const, id: g.id } })),
    ...servicios.filter(tienePagina).map((s) => ({ params: { slug: s.id }, props: { tipo: 'servicio' as const, id: s.id } })),
  ];
}

const tarjeta = (s: Servicio) => ({
  id: s.id,
  nombre: s.data.nombre,
  resumen: s.data.resumen,
  cuando: s.data.cuando,
  nuevo: s.data.nuevo,
  href: servicioHref(s),
});
export type TarjetaServicio = ReturnType<typeof tarjeta>;

export async function getServicioPageData(id: string) {
  const [servicios, grupos] = await Promise.all([getServicios(), getGrupos()]);
  const servicio = servicios.find((s) => s.id === id)!;
  const grupo = grupos.find((g) => g.id === servicio.data.grupo) as Grupo;

  const migas: Miga[] = [{ nombre: 'Inicio', href: '/' }];
  if (tienePagina(grupo)) migas.push({ nombre: grupo.data.corto, href: grupoHref(grupo) });
  migas.push({ nombre: servicio.data.nombre, href: servicioHref(servicio) });

  const relacionados = (servicio.data.relacionados ?? [])
    .map((rid) => servicios.find((s) => s.id === rid))
    .filter((s): s is Servicio => Boolean(s) && tienePagina(s!))
    .map(tarjeta);

  return {
    servicio,
    migas,
    relacionados,
    proyectos: await getProyectosDeServicio(id),
    testimonios: await getTestimoniosEs(id),
    nombresServicios: Object.fromEntries(servicios.map((s) => [s.id, s.data.nombre])),
  };
}

export async function getGrupoPageData(id: string) {
  const [servicios, grupos] = await Promise.all([getServicios(), getGrupos()]);
  const grupo = grupos.find((g) => g.id === id)!;
  return {
    grupo,
    migas: [
      { nombre: 'Inicio', href: '/' },
      { nombre: grupo.data.corto, href: grupoHref(grupo) },
    ] as Miga[],
    servicios: servicios.filter((s) => s.data.grupo === id).map(tarjeta),
    testimonios: await getTestimoniosEs(),
  };
}
