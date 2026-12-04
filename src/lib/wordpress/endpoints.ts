/**
 * WordPress REST routes, relative to `${WORDPRESS_URL}/wp-json`.
 *
 * Only WordPress core routes are listed. JetEngine routes (CPT/CCT endpoints,
 * Query Builder, Options Pages) depend on how the installation is configured and
 * must be added only after inspecting real responses. See
 * docs/jetengine-integration.md.
 */
export const wpCoreEndpoints = {
  pages: '/wp/v2/pages',
  posts: '/wp/v2/posts',
  media: '/wp/v2/media',
  categories: '/wp/v2/categories',
} as const;

/** WordPress core caps `per_page` at 100. */
export const WP_MAX_PER_PAGE = 100;
