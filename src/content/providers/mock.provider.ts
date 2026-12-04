import type { Navigation, Page, Post, SiteSettings } from '@/types/content';
import { HOMEPAGE_SLUG, mockPages } from '../mock/pages';
import { mockNavigation } from '../mock/navigation';
import { mockPosts } from '../mock/posts';
import { mockSiteSettings } from '../mock/settings';
import { ContentSourceError } from '../errors';
import {
  validateNavigation,
  validatePage,
  validatePost,
  validateSiteSettings,
  type ValidationWarning,
} from '../validation';
import type { ContentProvider } from './types';

export interface MockContentData {
  homepageSlug: string;
  pages: unknown[];
  posts: unknown[];
  navigation: unknown;
  settings: unknown;
}

const defaultData: MockContentData = {
  homepageSlug: HOMEPAGE_SLUG,
  pages: mockPages,
  posts: mockPosts,
  navigation: mockNavigation,
  settings: mockSiteSettings,
};

/**
 * Serves local structured data from src/content/mock. The data runs through
 * the same validation as CMS data, so mistakes surface during development.
 */
export class MockContentProvider implements ContentProvider {
  constructor(
    private readonly data: MockContentData = defaultData,
    private readonly warn?: ValidationWarning,
  ) {}

  async getHomepage(): Promise<Page> {
    const page = await this.getPage(this.data.homepageSlug);
    if (!page) {
      throw new ContentSourceError(`Mock homepage "${this.data.homepageSlug}" was not found`);
    }
    return page;
  }

  async getPage(slug: string): Promise<Page | null> {
    const pages = await this.getPages();
    return pages.find((page) => page.slug === slug) ?? null;
  }

  async getPages(): Promise<Page[]> {
    return this.data.pages.map((page) => validatePage(page, this.warn));
  }

  async getPosts(): Promise<Post[]> {
    return this.data.posts
      .map((post) => validatePost(post))
      .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  }

  async getPost(slug: string): Promise<Post | null> {
    const posts = await this.getPosts();
    return posts.find((post) => post.slug === slug) ?? null;
  }

  async getNavigation(): Promise<Navigation> {
    return validateNavigation(this.data.navigation);
  }

  async getSiteSettings(): Promise<SiteSettings> {
    return validateSiteSettings(this.data.settings);
  }
}
