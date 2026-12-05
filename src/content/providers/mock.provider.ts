import type { Navigation, Offer, Page, Post, Project, Service, SiteSettings } from '@/types/content';
import { HOMEPAGE_SLUG, mockPages } from '../mock/pages';
import { mockNavigation } from '../mock/navigation';
import { mockOffers } from '../mock/offers';
import { mockPosts } from '../mock/posts';
import { mockProjects } from '../mock/projects';
import { mockServices } from '../mock/services';
import { mockSiteSettings } from '../mock/settings';
import { ContentSourceError } from '../errors';
import {
  assertUniqueSlugs,
  validateNavigation,
  validateOffer,
  validatePage,
  validatePost,
  validateProject,
  validateService,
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
  services: unknown[];
  /** Optional so older test data without offers keeps working. */
  offers?: unknown[];
  projects: unknown[];
}

const defaultData: MockContentData = {
  homepageSlug: HOMEPAGE_SLUG,
  pages: mockPages,
  posts: mockPosts,
  navigation: mockNavigation,
  settings: mockSiteSettings,
  services: mockServices,
  offers: mockOffers,
  projects: mockProjects,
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
    const pages = this.data.pages.map((page) => validatePage(page, this.warn));
    assertUniqueSlugs(pages, 'page');
    return pages;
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

  async getServices(): Promise<Service[]> {
    const services = this.data.services.map((service) => validateService(service));
    assertUniqueSlugs(services, 'service');
    return services;
  }

  async getOffers(): Promise<Offer[]> {
    const offers = (this.data.offers ?? []).map((offer) => validateOffer(offer));
    assertUniqueSlugs(offers, 'offer');
    return offers.sort((a, b) => a.order - b.order);
  }

  async getProjects(): Promise<Project[]> {
    const projects = this.data.projects.map((project) => validateProject(project));
    assertUniqueSlugs(projects, 'project');
    return projects.sort((a, b) => a.order - b.order);
  }

  async getProject(slug: string): Promise<Project | null> {
    const projects = await this.getProjects();
    return projects.find((project) => project.slug === slug) ?? null;
  }
}
