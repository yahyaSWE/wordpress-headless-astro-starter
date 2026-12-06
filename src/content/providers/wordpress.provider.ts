import type { z } from 'zod';
import type { MediaAsset, Navigation, Offer, Page, Post, Project, Service, SiteSettings } from '@/types/content';
import { galleryIds } from '@/lib/wordpress/mappers/shared';
import type { WordPressClient } from '@/lib/wordpress/client';
import { WP_MAX_PER_PAGE, wpEndpoints } from '@/lib/wordpress/endpoints';
import { mapWordPressMedia } from '@/lib/wordpress/mappers/media';
import { mapWordPressNavigation } from '@/lib/wordpress/mappers/navigation';
import { mapWordPressOffer } from '@/lib/wordpress/mappers/offer';
import { buildPagePaths, mapWordPressPage } from '@/lib/wordpress/mappers/page';
import { mapWordPressProject } from '@/lib/wordpress/mappers/project';
import { mapWordPressService } from '@/lib/wordpress/mappers/service';
import { mapWordPressSiteSettings } from '@/lib/wordpress/mappers/site-settings';
import {
  wpMediaSchema,
  wpNavigationSchema,
  wpOfferSchema,
  wpPageSchema,
  wpProjectSchema,
  wpServiceSchema,
  wpSiteSettingsSchema,
  type WpPage,
} from '@/lib/wordpress/schemas';
import { ContentSourceError, ContentValidationError } from '../errors';
import {
  assertUniqueSlugs,
  validateOffer,
  validatePage,
  validateProject,
  validateService,
  validateSiteSettings,
  type ValidationWarning,
} from '../validation';
import type { ContentProvider } from './types';

const defaultWarn: ValidationWarning = (message) => console.warn(`[wordpress] ${message}`);

/**
 * WordPress + JetEngine content provider.
 *
 *   client.getAll  →  raw schema (lib/wordpress/schemas)  →  mapper  →  validation.ts  →  model
 *
 * Implemented: pages (JetEngine "page_sections"), projects, services, offers (formats
 * verified, see docs/jetengine-integration.md), site settings and navigation
 * (headless-integration plugin). Not implemented: posts (no blog yet) — those
 * methods throw rather than return mock data.
 *
 * Entries that fail validation (for example a project without category) are
 * skipped with a build warning, like invalid page sections.
 */
export class WordPressContentProvider implements ContentProvider {
  private projectsRequest?: Promise<Project[]>;
  private servicesRequest?: Promise<Service[]>;
  private offersRequest?: Promise<Offer[]>;
  private siteConfigRequest?: Promise<{ settings: SiteSettings; frontPageId?: number }>;
  private rawPagesRequest?: Promise<{ pages: WpPage[]; pathById: Map<number, string> }>;
  private pagesRequest?: Promise<Page[]>;
  private navigationRequest?: Promise<Navigation>;

  constructor(
    private readonly client: WordPressClient,
    private readonly warn: ValidationWarning = defaultWarn,
  ) {}

  private notImplemented(method: string): never {
    throw new ContentSourceError(
      `WordPressContentProvider.${method}() is not implemented yet. ` +
        'Set CONTENT_SOURCE=mock, or implement it (see docs/jetengine-integration.md).',
    );
  }

  /** Validates, maps and checks each raw entry; skips invalid ones with a warning. */
  private normalizeEntries<TRaw extends { slug?: unknown; id?: unknown }, TModel>(
    label: string,
    items: unknown[],
    rawSchema: z.ZodType<TRaw>,
    map: (raw: TRaw) => unknown,
    validate: (input: unknown) => TModel,
  ): TModel[] {
    const result: TModel[] = [];
    for (const item of items) {
      const raw = rawSchema.safeParse(item);
      const ref = describe(item);
      if (!raw.success) {
        this.warn(`skipped ${label} ${ref}: unexpected response shape\n  - ${raw.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n  - ')}`);
        continue;
      }
      try {
        result.push(validate(map(raw.data)));
      } catch (error) {
        if (!(error instanceof ContentValidationError)) throw error;
        this.warn(`skipped ${label} ${ref}: ${error.message}`);
      }
    }
    return result;
  }

  getProjects(): Promise<Project[]> {
    this.projectsRequest ??= this.client
      .getAll(wpEndpoints.projects, {
        orderby: 'menu_order',
        order: 'asc',
        _embed: 'wp:term,wp:featuredmedia',
      })
      .then(async (items) => {
        const mediaById = await this.getGalleryMedia(items);
        const projects = this.normalizeEntries(
          'project',
          items,
          wpProjectSchema,
          (raw) => mapWordPressProject(raw, mediaById),
          validateProject,
        );
        assertUniqueSlugs(projects, 'project');
        return projects.sort((a, b) => a.order - b.order);
      });
    return this.projectsRequest;
  }

  /** Loads every gallery image of the given projects with one request per 100 IDs. */
  private async getGalleryMedia(items: unknown[]): Promise<Map<number, MediaAsset>> {
    const ids = new Set<number>();
    for (const item of items) {
      const raw = wpProjectSchema.safeParse(item);
      if (raw.success) galleryIds(raw.data.meta.project_gallery).forEach((id) => ids.add(id));
    }
    const mediaById = new Map<number, MediaAsset>();
    const all = [...ids];
    for (let start = 0; start < all.length; start += WP_MAX_PER_PAGE) {
      const chunk = all.slice(start, start + WP_MAX_PER_PAGE);
      const media = await this.client.getAll(wpEndpoints.media, {
        include: chunk.join(','),
        _fields: 'id,source_url,alt_text,caption,media_details',
      });
      for (const item of media) {
        const raw = wpMediaSchema.safeParse(item);
        if (raw.success) mediaById.set(raw.data.id, mapWordPressMedia(raw.data));
        else this.warn(`skipped gallery image ${describe(item)}: unexpected response shape`);
      }
    }
    for (const id of ids) {
      if (!mediaById.has(id)) this.warn(`gallery image ${id} was not found (deleted or not public)`);
    }
    return mediaById;
  }

  async getProject(slug: string): Promise<Project | null> {
    const projects = await this.getProjects();
    return projects.find((project) => project.slug === slug) ?? null;
  }

  getServices(): Promise<Service[]> {
    this.servicesRequest ??= this.client
      .getAll(wpEndpoints.services, { orderby: 'menu_order', order: 'asc' })
      .then((items) => {
        const services = this.normalizeEntries('service', items, wpServiceSchema, mapWordPressService, validateService);
        assertUniqueSlugs(services, 'service');
        return services;
      });
    return this.servicesRequest;
  }

  getOffers(): Promise<Offer[]> {
    this.offersRequest ??= this.client
      .getAll(wpEndpoints.offers, { orderby: 'menu_order', order: 'asc' })
      .then((items) => {
        const offers = this.normalizeEntries('offer', items, wpOfferSchema, mapWordPressOffer, validateOffer);
        assertUniqueSlugs(offers, 'offer');
        return offers.sort((a, b) => a.order - b.order);
      });
    return this.offersRequest;
  }

  /** Published pages (raw) plus their full paths from the parent chain. */
  private getRawPages() {
    this.rawPagesRequest ??= this.client.getAll(wpEndpoints.pages, { orderby: 'menu_order', order: 'asc', _embed: 'wp:featuredmedia' }).then((items) => {
      const pages: WpPage[] = [];
      for (const item of items) {
        const raw = wpPageSchema.safeParse(item);
        if (raw.success) pages.push(raw.data);
        else this.warn(`skipped page ${describe(item)}: unexpected response shape`);
      }
      return { pages, pathById: buildPagePaths(pages) };
    });
    return this.rawPagesRequest;
  }

  getPages(): Promise<Page[]> {
    this.pagesRequest ??= this.getRawPages().then(({ pages, pathById }) => {
      const context = { pathById, cmsOrigin: this.client.origin, warn: this.warn };
      const result = this.normalizeEntries(
        'page',
        pages,
        wpPageSchema,
        (raw) => mapWordPressPage(raw, context),
        (input) => validatePage(input, this.warn),
      );
      assertUniqueSlugs(result, 'page');
      return result;
    });
    return this.pagesRequest;
  }

  async getPage(slug: string): Promise<Page | null> {
    const pages = await this.getPages();
    return pages.find((page) => page.slug === slug) ?? null;
  }

  /** The page set under Settings → Reading → "A static page" (via the plugin). */
  async getHomepage(): Promise<Page> {
    const [{ frontPageId }, pages] = await Promise.all([this.getSiteConfig(), this.getPages()]);
    if (!frontPageId) {
      throw new ContentSourceError(
        'No homepage: set Settings → Reading → "Your homepage displays" to a static page in WordPress ' +
          '(requires headless-integration plugin ≥ 1.1.0).',
      );
    }
    const page = pages.find((candidate) => candidate.id === `wp-page-${frontPageId}`);
    if (!page) {
      throw new ContentSourceError(`The front page (WordPress id ${frontPageId}) is not published or failed validation.`);
    }
    return page;
  }

  getNavigation(): Promise<Navigation> {
    this.navigationRequest ??= Promise.all([
      this.client.get(wpEndpoints.navigation),
      this.getRawPages(),
      this.getSiteConfig(),
    ]).then(([{ data }, { pathById }, { frontPageId }]) => {
      const raw = wpNavigationSchema.safeParse(data);
      if (!raw.success) {
        throw new ContentValidationError(
          'Unexpected response from /headless/v1/navigation (is the headless-integration plugin ≥ 1.1.0 active?)',
          raw.error.issues.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`),
        );
      }
      return mapWordPressNavigation(raw.data, { pathById, frontPageId, cmsOrigin: this.client.origin, warn: this.warn });
    });
    return this.navigationRequest;
  }

  async getPosts(): Promise<Post[]> {
    return this.notImplemented('getPosts');
  }

  async getPost(_slug: string): Promise<Post | null> {
    return this.notImplemented('getPost');
  }

  /**
   * Site settings are required on every page, so unlike collection entries an
   * invalid response fails the build (ContentValidationError).
   */
  async getSiteSettings(): Promise<SiteSettings> {
    return (await this.getSiteConfig()).settings;
  }

  private getSiteConfig() {
    this.siteConfigRequest ??= this.client.get(wpEndpoints.siteSettings).then(({ data }) => {
      const raw = wpSiteSettingsSchema.safeParse(data);
      if (!raw.success) {
        throw new ContentValidationError(
          'Unexpected response from /headless/v1/site-settings (is the headless-integration plugin active and up to date?)',
          raw.error.issues.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`),
        );
      }
      const frontPageId = raw.data.front_page_id && raw.data.front_page_id > 0 ? raw.data.front_page_id : undefined;
      return { settings: validateSiteSettings(mapWordPressSiteSettings(raw.data)), frontPageId };
    });
    return this.siteConfigRequest;
  }
}

function describe(item: unknown): string {
  const record = (typeof item === 'object' && item !== null ? item : {}) as { id?: unknown; slug?: unknown };
  return `"${String(record.slug ?? '?')}" (id ${String(record.id ?? '?')})`;
}
