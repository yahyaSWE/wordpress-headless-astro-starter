// @ts-check
import { defineConfig, envField } from 'astro/config';
import { loadEnv } from 'vite';

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// astro.config.mjs runs before astro:env is available, so SITE_URL is read
// with Vite's loadEnv. It is the public Astro origin used for canonical URLs,
// the sitemap and Open Graph — never the WordPress CMS domain.
const { SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');

// https://astro.build/config
export default defineConfig({
  site: SITE_URL || 'http://localhost:4321',
  output: 'static',
  // Directory-style output (/om-oss/index.html) served by Apache/Nginx always
  // resolves with a trailing slash; keep links and canonical URLs consistent.
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },

  integrations: [react(), sitemap()],

  env: {
    schema: {
      CONTENT_SOURCE: envField.enum({
        context: 'server',
        access: 'public',
        values: ['mock', 'wordpress'],
        default: 'mock',
      }),
      WORDPRESS_URL: envField.string({
        context: 'server',
        access: 'public',
        url: true,
        optional: true,
      }),
      // Public endpoint the browser will POST quote requests to (Phase 3).
      QUOTE_API_URL: envField.string({
        context: 'client',
        access: 'public',
        url: true,
        optional: true,
      }),
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },
});
