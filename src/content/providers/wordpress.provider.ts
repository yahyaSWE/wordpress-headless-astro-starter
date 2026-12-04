import type { Navigation, Page, Post, Project, Service, SiteSettings } from '@/types/content';
import type { WordPressClient } from '@/lib/wordpress/client';
import { ContentSourceError } from '../errors';
import type { ContentProvider } from './types';

/**
 * WordPress + JetEngine content provider — NOT IMPLEMENTED (Phase 4).
 *
 * The response shapes of JetEngine fields, repeaters, relations and options
 * pages depend on the actual installation. Each method will be implemented
 * after inspecting real API responses, following docs/jetengine-integration.md:
 *
 *   client.get / client.getAll  →  mappers (lib/wordpress/mappers)  →  validation.ts  →  model
 *
 * Until then every method throws, so CONTENT_SOURCE=wordpress fails the build
 * loudly instead of silently publishing mock data.
 */
export class WordPressContentProvider implements ContentProvider {
  constructor(private readonly client: WordPressClient) {}

  private notImplemented(method: string): never {
    // `client` is held for the real implementation.
    void this.client;
    throw new ContentSourceError(
      `WordPressContentProvider.${method}() is not implemented yet. ` +
        'Set CONTENT_SOURCE=mock, or implement the provider (see docs/jetengine-integration.md).',
    );
  }

  async getHomepage(): Promise<Page> {
    return this.notImplemented('getHomepage');
  }

  async getPage(_slug: string): Promise<Page | null> {
    return this.notImplemented('getPage');
  }

  async getPages(): Promise<Page[]> {
    return this.notImplemented('getPages');
  }

  async getPosts(): Promise<Post[]> {
    return this.notImplemented('getPosts');
  }

  async getPost(_slug: string): Promise<Post | null> {
    return this.notImplemented('getPost');
  }

  async getNavigation(): Promise<Navigation> {
    return this.notImplemented('getNavigation');
  }

  async getSiteSettings(): Promise<SiteSettings> {
    return this.notImplemented('getSiteSettings');
  }

  async getServices(): Promise<Service[]> {
    return this.notImplemented('getServices');
  }

  async getProjects(): Promise<Project[]> {
    return this.notImplemented('getProjects');
  }

  async getProject(_slug: string): Promise<Project | null> {
    return this.notImplemented('getProject');
  }
}
