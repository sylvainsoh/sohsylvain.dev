// @ts-check
import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.sohsylvain.dev',
  integrations: [vue(), sitemap()],
  // Content-Security-Policy en balise meta, avec les empreintes des scripts et styles d'Astro.
  security: { csp: true },
});
