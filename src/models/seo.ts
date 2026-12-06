import { site } from './site';
import type { Faq } from './faqs';
import type { Servicio } from './repositories/content.repo';

/** JSON-LD de la empresa con su catálogo de servicios. */
export function organizationLd(servicios: Servicio[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${site.url}/#empresa`,
    name: site.name,
    alternateName: ['Run My Dev', 'runmydev'],
    url: site.url,
    logo: `${site.url}/brand/logo-runmydev.png`,
    description: site.description,
    email: site.email,
    areaServed: ['ES', 'Latinoamérica'],
    sameAs: site.social.map((s) => s.href),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Servicios',
      itemListElement: servicios.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.data.nombre, url: `${site.url}/${s.id}/` },
      })),
    },
  };
}

export function serviceLd(s: Servicio) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${site.url}/${s.id}/#servicio`,
    name: s.data.nombre,
    serviceType: s.data.keyword,
    description: s.data.metaDescription,
    url: `${site.url}/${s.id}/`,
    provider: { '@id': `${site.url}/#empresa` },
    areaServed: 'ES',
  };
}

export function breadcrumbLd(migas: { nombre: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: migas.map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: m.nombre,
      item: new URL(m.href, site.url).href,
    })),
  };
}

export function faqLd(faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.pregunta,
      acceptedAnswer: { '@type': 'Answer', text: f.respuesta },
    })),
  };
}
