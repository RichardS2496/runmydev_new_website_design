import { getGruposConServicios, grupoHref, servicioHref, tienePagina } from '@models/repositories/content.repo';

export type MenuServicio = { nombre: string; menu: string; nuevo: boolean; href: string };
export type MenuGrupo = { id: string; nombre: string; href?: string; servicios: MenuServicio[] };

/** Datos compartidos por cabecera y pie: servicios agrupados por prioridad comercial. */
export async function getLayoutData() {
  const grupos = await getGruposConServicios();
  const menu: MenuGrupo[] = grupos.map(({ grupo, servicios }) => ({
    id: grupo.id,
    nombre: grupo.data.corto,
    href: tienePagina(grupo) ? grupoHref(grupo) : undefined,
    servicios: servicios.map((s) => ({
      nombre: s.data.nombre,
      menu: s.data.menu,
      nuevo: s.data.nuevo,
      href: servicioHref(s),
    })),
  }));
  return {
    grupos: menu,
    /** Lista plana, en orden de prioridad, para el pie y el menú móvil */
    servicios: menu.flatMap((g) => g.servicios),
  };
}
