/**
 * Normalized content models. These are independent of WordPress and JetEngine:
 * providers translate external data into these shapes at the boundary.
 */
import type { PageSection } from './sections';
import type { SEO } from './seo';

/** An image or file. URLs may be root-relative (mock) or absolute (CMS). */
export interface MediaAsset {
  url: string;
  /** Required for accessibility. Use "" only for purely decorative images. */
  alt: string;
  width?: number;
  height?: number;
}

export interface Link {
  label: string;
  href: string;
  /** Opens in a new tab with rel="noopener noreferrer". */
  external?: boolean;
}

export type ButtonVariant = 'primary' | 'secondary';

export interface Button extends Link {
  variant?: ButtonVariant;
}

export interface Page {
  id: string;
  /** Full path without leading or trailing slashes, e.g. "tjanster/montering". */
  slug: string;
  title: string;
  seo: SEO;
  sections: PageSection[];
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  /**
   * Body HTML. Mock content is trusted repository content. CMS-provided HTML
   * must be sanitized by the provider before it reaches this model.
   */
  html: string;
  /** ISO 8601 date-time. */
  publishedAt: string;
  updatedAt?: string;
  image?: MediaAsset;
  seo: SEO;
}

export interface NavigationItem {
  label: string;
  href: string;
  external?: boolean;
  children?: NavigationItem[];
}

export interface Navigation {
  primary: NavigationItem[];
  footer: NavigationItem[];
}

export interface Address {
  label?: string;
  street: string;
  postalCode: string;
  city: string;
  country?: string;
}

export interface OpeningHours {
  /** Display label, e.g. "Mån–fre". */
  days: string;
  /** Display value, e.g. "08–17" or "Stängt". */
  hours: string;
}

export interface SocialLink {
  platform: 'facebook' | 'instagram' | 'linkedin' | 'youtube' | 'x' | 'tiktok' | 'other';
  url: string;
  label?: string;
}

/** Public, site-wide information. Never place credentials or private data here. */
export interface SiteSettings {
  companyName: string;
  logo?: MediaAsset;
  contact: {
    email?: string;
    phone?: string;
  };
  addresses: Address[];
  openingHours: OpeningHours[];
  socialLinks: SocialLink[];
  defaultSeo: {
    /** Contains "%s", which is replaced by the page title. */
    titleTemplate: string;
    description?: string;
    image?: MediaAsset;
  };
  globalCta?: Button;
  legalLinks: Link[];
  /** Organization number or similar public business identifiers. */
  organizationNumber?: string;
  /**
   * What the site represents in structured data. Use "Person" for a
   * sole consultant without a company brand. Defaults to "Organization".
   */
  structuredDataType?: 'Organization' | 'Person';
  /** Short professional title, e.g. "Konsult inom headless commerce". */
  tagline?: string;
}

/** Offered service. Future JetEngine CPT "services". */
export interface Service {
  id: string;
  slug: string;
  title: string;
  /** One or two sentences for cards. */
  summary: string;
  /** Typical assignments or deliverables, shown as a list. */
  highlights: string[];
  /** Technologies or platforms commonly used. */
  technologies: string[];
}

/** Future JetEngine/WordPress taxonomy "project_category". */
export interface ProjectCategory {
  slug: string;
  label: string;
}

/** Reference or completed project. Future JetEngine CPT "projects". */
export interface Project {
  id: string;
  /** Single segment; the project lives at /projekt/<slug>/. */
  slug: string;
  title: string;
  /** One or two sentences for cards and meta description fallback. */
  summary: string;
  category: ProjectCategory;
  /** Technologies and keywords shown as tags. */
  tags: string[];
  industry?: string;
  /** The problem the project solved. */
  challenge?: string;
  /** What was built or delivered. */
  highlights: string[];
  /** Measurable outcome, only when it is a real, stated result. */
  outcome?: string;
  /** Public links (live site, app stores). Never private repositories. */
  links: Link[];
  image?: MediaAsset;
  /** Shown in "featured" project grids. */
  featured: boolean;
  /** Ascending sort order. */
  order: number;
  seo: SEO;
}
