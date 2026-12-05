import type { Navigation, Offer, Page, Post, Project, Service, SiteSettings } from '@/types/content';

/**
 * Read-only access to published content. Every implementation returns the
 * same validated, normalized models, so pages and components never know which
 * source is active.
 *
 * Write operations (quote requests, contact forms) do not belong here; they get
 * their own service interfaces in src/features/.
 */
export interface ContentProvider {
  getHomepage(): Promise<Page>;
  /** Returns null when no page has this slug. */
  getPage(slug: string): Promise<Page | null>;
  /** All published pages, including the homepage. */
  getPages(): Promise<Page[]>;
  /** Published posts, newest first. */
  getPosts(): Promise<Post[]>;
  getPost(slug: string): Promise<Post | null>;
  getNavigation(): Promise<Navigation>;
  getSiteSettings(): Promise<SiteSettings>;
  /** All services in display order. */
  getServices(): Promise<Service[]>;
  /** All offers (ways to engage) in display order. */
  getOffers(): Promise<Offer[]>;
  /** All published projects, sorted by `order`. */
  getProjects(): Promise<Project[]>;
  getProject(slug: string): Promise<Project | null>;
}

export type ContentSource = 'mock' | 'wordpress';
