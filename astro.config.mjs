import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://akustikaob.com',
  trailingSlash: 'ignore',
  adapter: cloudflare({
    imageService: 'compile',
  }),
  redirects: {
    '/kapaciteti': { status: 301, destination: '/proizvodnja/' },
    '/tehnologije': { status: 301, destination: '/proizvodnja/' },
    '/en/capabilities': { status: 301, destination: '/en/production/' },
    '/rfq': { status: 301, destination: '/upit/' },
  },
  i18n: {
    defaultLocale: 'sr',
    locales: ['sr', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname.replace(/\/$/, '') || '/';
        const excluded = new Set([
          '/404',
          '/kapaciteti',
          '/tehnologije',
          '/en/capabilities',
          '/rfq',
        ]);
        return !pathname.startsWith('/api/') && !excluded.has(pathname);
      },
      i18n: {
        defaultLocale: 'sr',
        locales: {
          sr: 'sr',
          en: 'en',
        },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      target: 'es2022',
    },
    optimizeDeps: {
      exclude: ['online-3d-viewer', 'dxf-render'],
    },
  },
});
