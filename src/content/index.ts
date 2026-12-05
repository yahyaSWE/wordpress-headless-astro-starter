/**
 * The single entry point pages use to read content:
 *
 *   import { content } from '@/content';
 *   const page = await content.getPage('om-oss');
 *
 * The source is selected by CONTENT_SOURCE (validated by the env schema in
 * astro.config.mjs). This module runs at build time only.
 */
import { CONTENT_SOURCE, WORDPRESS_URL } from 'astro:env/server';
import { createContentProvider } from './providers/factory';

export const content = createContentProvider({
  source: CONTENT_SOURCE,
  wordpressUrl: WORDPRESS_URL,
});

export type { ContentProvider } from './providers/types';
export { getSectionData, selectOffers, selectProjects, selectServices, type SectionData } from './section-data';
export { ContentSourceError, ContentValidationError } from './errors';
