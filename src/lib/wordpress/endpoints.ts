/**
 * WordPress REST routes, relative to `${WORDPRESS_URL}/wp-json`.
 *
 * Core routes plus custom post types and taxonomies registered with JetEngine
 * and verified on the development installation (docs/jetengine-integration.md).
 * Add routes here only after inspecting real responses.
 */
export const wpEndpoints = {
  pages: '/wp/v2/pages',
  posts: '/wp/v2/posts',
  media: '/wp/v2/media',
  // JetEngine CPTs (verified)
  projects: '/wp/v2/projects',
  services: '/wp/v2/services',
  offers: '/wp/v2/offers',
  // JetEngine taxonomies (verified)
  projectCategories: '/wp/v2/project_category',
  projectTags: '/wp/v2/project_tag',
  // Own plugin: wordpress/plugins/headless-integration
  siteSettings: '/headless/v1/site-settings',
  navigation: '/headless/v1/navigation',
} as const;

/** WordPress core caps `per_page` at 100. */
export const WP_MAX_PER_PAGE = 100;
