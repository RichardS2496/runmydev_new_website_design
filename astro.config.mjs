// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://runmydev.com',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !page.includes('/marca/') })],
  vite: {
    plugins: [tailwindcss()],
  },
});
