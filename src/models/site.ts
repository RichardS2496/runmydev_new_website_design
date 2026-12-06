import resumenResenas from '../content/resenas-resumen.json';

/** Datos globales de la empresa: una sola fuente para cabecera, pie, SEO y JSON-LD. */
export const site = {
  name: 'RunMyDev',
  url: 'https://runmydev.com',
  description:
    'Agencia de diseño y desarrollo web: webs, tiendas online, identidad de marca, Google Ads, mantenimiento, automatizaciones y desarrollo con IA.',
  email: 'contact@runmydev.com',
  trustpilot: 'https://es.trustpilot.com/review/runmydev.com',
  /** Resumen público de Trustpilot. Lo actualiza `npm run resenas:actualizar`; sin datos no se muestra ninguna nota. */
  resenas: resumenResenas as { nota?: number; total?: number; actualizado?: string },
  social: [
    { label: 'Instagram', href: 'https://www.instagram.com/runmydev/' },
    { label: 'Facebook', href: 'https://www.facebook.com/runmydev/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/run-my-dev' },
  ],
} as const;

export const nav = {
  main: [
    { label: 'Analiza tu web', href: '/analisis-web/' },
    { label: 'Portafolio', href: '/portafolio/' },
    { label: 'Blog', href: '/blog/' },
    { label: 'Contacto', href: '/contacto/' },
  ],
  quote: { label: 'Calcula tu presupuesto', href: '/presupuesto/' },
  client: { label: 'Área cliente', href: '/cliente/' },
  legal: [
    { label: 'Aviso legal', href: '/aviso-legal/' },
    { label: 'Privacidad', href: '/privacidad/' },
    { label: 'Cookies', href: '/cookies/' },
  ],
} as const;
