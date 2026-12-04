import type { SiteSettings } from '@/types/content';
import { absoluteUrl } from '@/lib/utils/url';

/**
 * JSON-LD builders. Only emit data that is actually present in the content:
 * no invented ratings, prices or availability.
 */

export type JsonLd = Record<string, unknown>;

/**
 * The entity behind the site: an Organization, or a Person for a sole
 * consultant (SiteSettings.structuredDataType).
 */
export function siteEntityJsonLd(settings: SiteSettings, site: URL): JsonLd {
  const address = settings.addresses[0];
  const isPerson = settings.structuredDataType === 'Person';
  return {
    '@context': 'https://schema.org',
    '@type': isPerson ? 'Person' : 'Organization',
    name: settings.companyName,
    url: absoluteUrl('/', site),
    ...(isPerson && settings.tagline && { jobTitle: settings.tagline }),
    ...(!isPerson && settings.logo && { logo: absoluteUrl(settings.logo.url, site) }),
    ...(settings.contact.email && { email: settings.contact.email }),
    ...(settings.contact.phone && { telephone: settings.contact.phone }),
    ...(address && {
      address: {
        '@type': 'PostalAddress',
        streetAddress: address.street,
        postalCode: address.postalCode,
        addressLocality: address.city,
        ...(address.country && { addressCountry: address.country }),
      },
    }),
    ...(settings.socialLinks.length > 0 && { sameAs: settings.socialLinks.map((link) => link.url) }),
  };
}

export interface BreadcrumbItem {
  label: string;
  /** Root-relative path. */
  href: string;
}

export function breadcrumbJsonLd(items: BreadcrumbItem[], site: URL): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: absoluteUrl(item.href, site),
    })),
  };
}

/** Serializes JSON-LD for a <script> tag, escaping "<" so content cannot close the tag. */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
