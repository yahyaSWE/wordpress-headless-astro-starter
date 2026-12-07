import type { SiteSettings, SocialLink } from '@/types/content';
import type { WpSiteSettings } from '../schemas';
import { decodeEntities, optionalText } from './shared';

const knownPlatforms = ['facebook', 'instagram', 'linkedin', 'youtube', 'x', 'tiktok', 'github'] as const;

/**
 * Maps the plugin's site-settings response to SiteSettings (validated by the
 * provider). Values the CMS does not manage yet (addresses, opening hours,
 * legal links) are empty lists.
 */
export function mapWordPressSiteSettings(raw: WpSiteSettings): Partial<SiteSettings> {
  const companyName = optionalText(raw.company_name) ?? '';
  const image = raw.seo_default_image;

  return {
    companyName,
    tagline: optionalText(raw.tagline),
    availability: optionalText(raw.availability),
    structuredDataType: raw.structured_data_type,
    contact: {
      email: optionalText(raw.contact_email),
      phone: optionalText(raw.contact_phone),
    },
    addresses: [],
    openingHours: [],
    socialLinks: raw.social_links.map(mapSocialLink),
    defaultSeo: {
      // An empty template falls back to "Page | Company"; a template without
      // %s is passed through and rejected by validation.
      titleTemplate: optionalText(raw.seo_title_template) ?? `%s | ${companyName}`,
      description: optionalText(raw.seo_default_description),
      image: image ? { url: image.url, alt: decodeEntities(image.alt), width: image.width ?? undefined, height: image.height ?? undefined } : undefined,
    },
    globalCta: raw.global_cta
      ? { label: decodeEntities(raw.global_cta.label), href: decodeEntities(raw.global_cta.url), variant: 'primary' }
      : undefined,
    legalLinks: [],
  };
}

function mapSocialLink(link: { platform: string; url: string }): SocialLink {
  const platform = link.platform.trim().toLowerCase();
  const known = (knownPlatforms as readonly string[]).includes(platform);
  return {
    platform: known ? (platform as SocialLink['platform']) : 'other',
    url: decodeEntities(link.url),
    ...(!known && link.platform.trim() !== '' && { label: link.platform.trim() }),
  };
}
