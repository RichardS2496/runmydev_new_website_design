/**
 * Datos legales: una sola fuente para el aviso legal, la privacidad, las cookies y la primera capa de los formularios.
 *
 * ⚠️ PENDIENTE: rellena `titular` cuando decidas la forma jurídica (autónomo o SL).
 *    Mientras falte algún dato, las páginas legales lo muestran como «pendiente» y el build avisa en consola.
 *    Guía: planes-de-desarrollo/08-cumplimiento-legal.md
 *
 * Si añades un proveedor, una cookie o una nueva recogida de datos, actualiza las listas de abajo
 * y la fecha `ACTUALIZADO`: las tres páginas se regeneran solas.
 */
import { site } from './site';

export type FormaJuridica = 'autonomo' | 'sociedad';

export interface Titular {
  formaJuridica: FormaJuridica | null;
  /** Autónomo: nombre y apellidos. Sociedad: razón social (p. ej. «RunMyDev Solutions, S.L.»). */
  nombreLegal: string | null;
  nombreComercial: string;
  nif: string | null;
  /** Domicilio fiscal (autónomo) o social (sociedad). Puede ser un domicilio fiscal virtual. */
  domicilio: string | null;
  /** Solo sociedades: «Registro Mercantil de …, tomo …, folio …, hoja …». */
  registroMercantil: string | null;
  email: string;
  /** Email para ejercer derechos RGPD. Puede ser el mismo que el de contacto. */
  emailPrivacidad: string;
}

export const titular: Titular = {
  formaJuridica: null,
  nombreLegal: null,
  nombreComercial: site.name,
  nif: null,
  domicilio: null,
  registroMercantil: null,
  email: site.email,
  emailPrivacidad: site.email,
};

/** Fecha de la última revisión de los textos legales (AAAA-MM-DD). */
export const ACTUALIZADO = '2026-12-06';

export const fechaLarga = (iso: string) =>
  new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${iso}T12:00:00`));

/** Datos del titular que faltan para publicar. */
export function pendientes(t: Titular = titular): string[] {
  const faltan: string[] = [];
  if (!t.formaJuridica) faltan.push('forma jurídica');
  if (!t.nombreLegal) faltan.push(t.formaJuridica === 'sociedad' ? 'razón social' : 'nombre y apellidos o razón social');
  if (!t.nif) faltan.push('NIF');
  if (!t.domicilio) faltan.push('domicilio');
  if (t.formaJuridica === 'sociedad' && !t.registroMercantil) faltan.push('datos del Registro Mercantil');
  return faltan;
}

if (import.meta.env?.PROD && pendientes().length) {
  console.warn(`\n⚠️  Textos legales: faltan datos del titular (${pendientes().join(', ')}). Edita src/models/legal.ts antes de publicar.\n`);
}

/** Nombre del responsable para textos: el legal si existe; si no, el comercial. */
export const responsable = () => titular.nombreLegal ?? titular.nombreComercial;

/* ── Proveedores que tratan datos por cuenta nuestra (encargados del tratamiento) ── */
export interface Proveedor {
  nombre: string;
  entidad: string;
  uso: string;
  ubicacion: string;
  garantias: string;
  privacidad: string;
}

export const PROVEEDORES: Proveedor[] = [
  {
    nombre: 'Cloudflare',
    entidad: 'Cloudflare, Inc.',
    uso: 'Alojamiento y entrega de la web, seguridad, protección antispam (Turnstile) y almacenamiento temporal del analizador.',
    ubicacion: 'Red global; sede en EE. UU.',
    garantias: 'Marco de Privacidad de Datos UE-EE. UU. y cláusulas contractuales tipo de la Comisión Europea.',
    privacidad: 'https://www.cloudflare.com/es-es/privacypolicy/',
  },
  {
    nombre: 'Brevo',
    entidad: 'Sendinblue SAS (Brevo)',
    uso: 'Envío de emails (informes, confirmaciones y avisos) y gestión de la lista de novedades.',
    ubicacion: 'Francia (UE)',
    garantias: 'Tratamiento dentro de la UE.',
    privacidad: 'https://www.brevo.com/legal/privacypolicy/',
  },
  {
    nombre: 'Hostinger',
    entidad: 'Hostinger International Ltd.',
    uso: 'Correo electrónico corporativo: buzón donde recibimos y respondemos tus mensajes.',
    ubicacion: 'Chipre (UE)',
    garantias: 'Tratamiento dentro de la UE.',
    privacidad: 'https://www.hostinger.com/legal/privacy-policy',
  },
];

/* ── Tratamientos de datos ─────────────────────────────────────────── */
export interface Tratamiento {
  id: string;
  nombre: string;
  datos: string;
  finalidad: string;
  base: string;
  plazo: string;
}

export const PLAZO_CONTACTO = '12 meses';

export const TRATAMIENTOS: Tratamiento[] = [
  {
    id: 'contacto',
    nombre: 'Formulario de contacto, calculadora de presupuesto y emails que nos envías',
    datos: 'Nombre, email y mensaje (en la calculadora, el tipo de cliente y las opciones elegidas en lugar del mensaje). Opcionales: empresa, teléfono, web y servicios que te interesan.',
    finalidad: 'Responder a tu consulta, enviarte el presupuesto que has calculado y, si lo pides, prepararte una propuesta.',
    base: 'Aplicación de medidas precontractuales a petición tuya (art. 6.1.b RGPD).',
    plazo: `${PLAZO_CONTACTO} desde el último contacto si no llegamos a trabajar juntos. Si contratas, pasa a «Clientes».`,
  },
  {
    id: 'informe',
    nombre: 'Envío del informe del analizador por email',
    datos: 'Email y dirección de la web analizada.',
    finalidad: 'Enviarte el informe que has pedido.',
    base: 'Tu consentimiento al solicitar el envío (art. 6.1.a RGPD).',
    plazo: 'No guardamos tu email en ninguna base de datos propia. El proveedor de envío conserva un registro técnico del envío durante un tiempo limitado.',
  },
  {
    id: 'novedades',
    nombre: 'Novedades y consejos por email',
    datos: 'Email, fecha y origen del consentimiento y, si vienes del analizador, la web analizada.',
    finalidad: 'Enviarte novedades, consejos y ofertas de nuestros servicios.',
    base: 'Tu consentimiento, con una casilla aparte y nunca premarcada (art. 6.1.a RGPD y art. 21 LSSI).',
    plazo: 'Hasta que te des de baja: hay un enlace en cada email, o puedes escribirnos.',
  },
  {
    id: 'analizador',
    nombre: 'Uso del analizador web gratuito',
    datos: 'Dirección de la web que analizas y un identificador seudonimizado de tu conexión (huella cifrada de la IP con la fecha y una clave secreta; la IP nunca se guarda en claro).',
    finalidad: 'Generar el informe, guardarlo en caché para no repetir el análisis y limitar el número de análisis gratuitos diarios por persona.',
    base: 'Interés legítimo en ofrecer el servicio y evitar abusos (art. 6.1.f RGPD).',
    plazo: '24 horas: después se borra automáticamente.',
  },
  {
    id: 'seguridad',
    nombre: 'Seguridad y protección antispam',
    datos: 'IP, datos técnicos del navegador y señales de interacción necesarias para distinguir personas de bots.',
    finalidad: 'Proteger la web y los formularios frente a ataques, spam y uso automatizado (Cloudflare y Cloudflare Turnstile).',
    base: 'Interés legítimo en la seguridad del servicio (art. 6.1.f RGPD y considerando 49).',
    plazo: 'El mínimo necesario según las políticas de Cloudflare; no los usamos para ningún otro fin.',
  },
  {
    id: 'clientes',
    nombre: 'Clientes',
    datos: 'Datos de contacto y facturación, y la información del proyecto.',
    finalidad: 'Prestar el servicio contratado, facturar y cumplir las obligaciones legales.',
    base: 'Ejecución del contrato (art. 6.1.b RGPD) y obligaciones legales (art. 6.1.c RGPD).',
    plazo: 'Mientras dure la relación y después durante los plazos legales: 6 años (Código de Comercio, art. 30) y 4 años (normativa tributaria).',
  },
];

/* ── Cookies y almacenamiento en el navegador ──────────────────────── */
export interface Cookie {
  nombre: string;
  titular: string;
  tipo: 'Cookie' | 'Almacenamiento local';
  finalidad: string;
  duracion: string;
  cuando: string;
}

export const COOKIES: Cookie[] = [
  {
    nombre: 'theme',
    titular: 'Propia',
    tipo: 'Almacenamiento local',
    finalidad: 'Recordar si has elegido el modo claro u oscuro.',
    duracion: 'Hasta que la borres desde el navegador.',
    cuando: 'Solo si pulsas el botón de cambiar de tema.',
  },
  {
    nombre: '__cf_bm',
    titular: 'Cloudflare',
    tipo: 'Cookie',
    finalidad: 'Distinguir personas de bots para proteger la web.',
    duracion: '30 minutos de inactividad.',
    cuando: 'Si la protección contra bots de Cloudflare está activa.',
  },
  {
    nombre: 'cf_clearance, cf_chl_*',
    titular: 'Cloudflare',
    tipo: 'Cookie',
    finalidad: 'Recordar que has superado una verificación de seguridad y detectar errores en ella.',
    duracion: 'Desde minutos hasta unas horas, según la configuración de seguridad.',
    cuando: 'Solo si se te muestra una verificación de seguridad.',
  },
];

/** Cookies que requieren consentimiento (analítica, publicidad…). Mientras esté vacía, no hace falta banner. */
export const COOKIES_CON_CONSENTIMIENTO: Cookie[] = [];
