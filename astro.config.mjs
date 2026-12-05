// @ts-check
import { defineConfig, envField } from 'astro/config';
import { loadEnv } from 'vite';

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// astro.config.mjs runs before astro:env is available, so SITE_URL is read
// with Vite's loadEnv. It is the public Astro origin used for canonical URLs,
// the sitemap and Open Graph — never the WordPress CMS domain.
const { SITE_URL, WORDPRESS_URL } = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');

// Images from the CMS are downloaded and optimized at build time
// (src/components/ui/ContentImage.astro), so only that host is allowed.
const imageDomains = WORDPRESS_URL ? [new URL(WORDPRESS_URL).hostname] : [];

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

  image: {
    domains: imageDomains,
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
