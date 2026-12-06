// @ts-check
import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import rehypeFiguras from './src/lib/rehype-figuras.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://runmydev.com',
  trailingSlash: 'always',
  // Todo sigue siendo estático salvo las rutas con `prerender = false` (/api/*), que corren en Cloudflare Workers
  adapter: cloudflare({
    imageService: 'compile', // las imágenes se optimizan al compilar, con sharp
  }),
  integrations: [sitemap({ filter: (page) => !page.includes('/marca/') && !page.includes('/api/') })],
  env: {
    schema: {
      // Análisis web: clave de PageSpeed Insights del servidor (el navegador ya no llama a Google)
      PSI_SERVER_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Análisis nuevos permitidos por persona y día (los repetidos en 24 h salen de la caché y no cuentan)
      ANALISIS_LIMITE_DIARIO: envField.number({ context: 'server', access: 'public', default: 3 }),
      // Brevo: envío del informe y lista de suscriptores
      BREVO_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      BREVO_LIST_ID: envField.number({ context: 'server', access: 'secret', optional: true }),
      EMAIL_REMITENTE: envField.string({ context: 'server', access: 'public', default: 'reports@runmydev.com' }),
      // Cloudflare Turnstile (antispam)
      PUBLIC_TURNSTILE_SITEKEY: envField.string({ context: 'client', access: 'public', optional: true }),
      TURNSTILE_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  markdown: {
    // Imágenes con título en el Markdown → <figure> con pie de foto
    rehypePlugins: [rehypeFiguras],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
