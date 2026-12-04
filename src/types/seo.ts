import type { MediaAsset } from './content';

/**
 * SEO metadata attached to a content entry. Every field is optional; missing
 * values fall back to the site defaults in SiteSettings.defaultSeo.
 */
export interface SEO {
  /** Page title without the site-wide suffix. */
  title?: string;
  description?: string;
  /**
   * Canonical path ("/om-oss/") or an absolute URL on the public site origin.
   * URLs on any other origin (such as the WordPress domain) are ignored.
   */
  canonical?: string;
  image?: MediaAsset;
  noindex?: boolean;
}

/** Fully resolved metadata, ready to render in <head>. */
export interface ResolvedSeo {
  title: string;
  description?: string;
  canonical: string;
  image?: MediaAsset & { absoluteUrl: string };
  noindex: boolean;
  locale: string;
  siteName: string;
  type: 'website' | 'article';
}
