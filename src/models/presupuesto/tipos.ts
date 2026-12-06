/**
 * Calculadora de presupuesto: tipos del catálogo, de la selección del usuario y del resultado.
 * La misma estructura sirve para el JSON de la etapa 1 y para la base de datos de la fase J.
 * Este archivo y `calcular.ts` no importan nada de Astro: se usan en el navegador, en el servidor y en las pruebas.
 */

export type GrupoProducto = 'ia' | 'soluciones' | 'webs' | 'otros';
export type PlanId = 'esencial' | 'pro' | 'crecimiento';

export interface Opcion {
  id: string;
  texto: string;
  /** € sin IVA que suma al precio */
  precio: number;
  semanasExtra?: number;
}

interface PreguntaBase {
  id: string;
  texto: string;
  ayuda?: string;
}

export type Pregunta = PreguntaBase &
  (
    | { tipo: 'unica'; opciones: Opcion[] }
    | { tipo: 'multiple'; opciones: Opcion[] }
    | { tipo: 'cantidad'; cantidad: { min: number; max: number; incluidas: number; precioUnidad: number; unidad: string; porDefecto?: number } }
    | { tipo: 'si_no'; precio: number; semanasExtra?: number }
  );

export interface Producto {
  id: string;
  grupo: GrupoProducto;
  nombre: string;
  descripcion: string;
  /** € sin IVA */
  precioBase: number;
  plazoSemanas: [number, number];
  preguntas: Pregunta[];
  /** null: el producto no necesita mantenimiento (p. ej., identidad de marca) */
  planRecomendado: PlanId | null;
  /** Proyecto a medida: el precio es un «desde» con más incertidumbre */
  aMedida?: boolean;
  activo: boolean;
  orden: number;
}

export interface PlanMantenimiento {
  id: PlanId;
  nombre: string;
  /** € sin IVA al mes */
  cuotaMensual: number;
  resumen: string;
  incluye: string[];
}

export interface Extra extends Opcion {
  descripcion?: string;
}

export interface ConfigPresupuesto {
  /** 0.21 */
  iva: number;
  /** 0.15 → el máximo del rango es un 15 % más alto */
  margenRango: number;
  /** Margen para proyectos a medida */
  margenRangoAMedida: number;
  /** 10 → redondea a decenas */
  redondeo: number;
  textoLegal: string;
}

export interface Catalogo {
  config: ConfigPresupuesto;
  grupos: { id: GrupoProducto; nombre: string }[];
  productos: Producto[];
  extras: Extra[];
  planes: PlanMantenimiento[];
  /** Ids de servicio (frontmatter `precioRef` o URL) que apuntan a un producto */
  alias: Record<string, string>;
}

/* ── Selección del usuario ─────────────────────────────────────────── */
export type Respuesta = string | string[] | number | boolean;

export interface Seleccion {
  productos: { id: string; respuestas: Record<string, Respuesta> }[];
  extras: string[];
  /** null = sin mantenimiento; undefined = el recomendado */
  plan?: PlanId | null;
}

/* ── Resultado ─────────────────────────────────────────────────────── */
export interface LineaDesglose {
  concepto: string;
  /** Producto al que pertenece; vacío para los extras */
  producto?: string;
  precio: number;
}

export interface Resultado {
  /** Sin IVA */
  min: number;
  max: number;
  minConIva: number;
  maxConIva: number;
  plazo: [number, number];
  plan: PlanMantenimiento | null;
  planRecomendado: PlanId | null;
  cuotaMensual: number;
  cuotaMensualConIva: number;
  desglose: LineaDesglose[];
  aMedida: boolean;
  /** Productos válidos que han entrado en el cálculo */
  productos: string[];
}
