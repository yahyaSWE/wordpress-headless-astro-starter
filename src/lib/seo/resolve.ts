import { siteConfig } from '@/config/site';
import type { SiteSettings } from '@/types/content';
import type { ResolvedSeo, SEO } from '@/types/seo';
import { absoluteUrl } from '@/lib/utils/url';

export interface ResolveSeoInput {
  seo: SEO | undefined;
  /** Fallback title when seo.title is not set (usually the page title). */
  fallbackTitle?: string;
  settings: SiteSettings;
  /** Current path, e.g. Astro.url.pathname. */
  pathname: string;
  /** Public site origin (Astro.site). */
  site: URL;
  type?: ResolvedSeo['type'];
  /** Use the plain company name as title (homepage). */
  isHomepage?: boolean;
}

/**
 * Canonical URLs must point at the public Astro site. A canonical on any other
 * origin (for example the WordPress CMS domain) is ignored.
 */
export function resolveCanonical(canonical: string | undefined, pathname: string, site: URL): string {
  if (canonical) {
    try {
      const url = new URL(canonical, site);
      if (url.origin === site.origin) return url.toString();
    } catch {
      // Fall through to the current page URL.
    }
  }
  return absoluteUrl(pathname, site);
}

export function applyTitleTemplate(template: string, title: string): string {
  return template.replace('%s', title);
}

export function resolveSeo(input: ResolveSeoInput): ResolvedSeo {
  const { seo = {}, settings, site } = input;
  const baseTitle = seo.title ?? input.fallbackTitle;

  const title =
    input.isHomepage && !seo.title
      ? settings.companyName
      : baseTitle
        ? applyTitleTemplate(settings.defaultSeo.titleTemplate, baseTitle)
        : settings.companyName;

  const image = seo.image ?? settings.defaultSeo.image;

  return {
    title,
    description: seo.description ?? settings.defaultSeo.description,
    canonical: resolveCanonical(seo.canonical, input.pathname, site),
    image: image ? { ...image, absoluteUrl: absoluteUrl(image.url, site) } : undefined,
    noindex: seo.noindex ?? false,
    locale: siteConfig.locale,
    siteName: settings.companyName,
    type: input.type ?? 'website',
  };
}
