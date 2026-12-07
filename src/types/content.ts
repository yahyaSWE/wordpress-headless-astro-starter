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
  /** Optional caption shown under the image (plain text). */
  caption?: string;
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
  /** Short supporting text, e.g. a price next to a jump link. */
  note?: string;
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
  platform: 'facebook' | 'instagram' | 'linkedin' | 'youtube' | 'x' | 'tiktok' | 'github' | 'other';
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
  /** Current availability, e.g. "Tar in ett fåtal nya uppdrag från januari 2027". */
  availability?: string;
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
  /** One-sentence value statement shown prominently in detailed lists. */
  lead?: string;
  /** Longer description of what the service includes. */
  description?: string;
}

/**
 * A way to engage the consultant (e.g. "Som CTO", "Som utvecklare").
 * JetEngine CPT "offers".
 */
export interface Offer {
  id: string;
  /** Single segment; also the anchor id on the offer page (#cto). */
  slug: string;
  title: string;
  /** One or two sentences for the overview panels. */
  summary: string;
  /** Longer introduction for the detailed view. Falls back to summary. */
  lead?: string;
  /** Short bullet list for the overview panels. */
  points: string[];
  /** Display price, e.g. "850–1 200 kr/h". */
  price?: string;
  priceNote?: string;
  /** "Det här tar jag ansvar för": title + description per row. */
  responsibilities: { title: string; description: string }[];
  /** "Passar när": one situation per entry. */
  fits: string[];
  /** Closing note under the fits list. */
  note?: string;
  /** Label of the contact action, e.g. "Prata om CTO-rollen". */
  actionLabel?: string;
  /** Presentation option for the panel and section. */
  tone: 'dark' | 'light';
  /** Show the services list under this offer in the detailed view. */
  showServices: boolean;
  /** Ascending sort order. */
  order: number;
}

/** Future JetEngine/WordPress taxonomy "project_category". */
export interface ProjectCategory {
  slug: string;
  label: string;
}

/** Predefined case colors (the folded corner on case rows). Mapped to tokens, never free CSS. */
export const projectAccents = ['red', 'orange', 'beige', 'blue', 'green', 'purple'] as const;
export type ProjectAccent = (typeof projectAccents)[number];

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
  /** Short text for case lists. Falls back to summary. */
  excerpt?: string;
  /** The consultant's role, e.g. "helhetsansvar". */
  role?: string;
  /** The problem the project solved. */
  challenge?: string;
  /** What was built and which choices were made. */
  solution?: string;
  /** What was built or delivered. */
  highlights: string[];
  /** Measurable outcome, only when it is a real, stated result. */
  outcome?: string;
  /** Public links (live site, app stores). Never private repositories. */
  links: Link[];
  /** Cover image (WordPress featured image). */
  image?: MediaAsset;
  /** Images that show the work, in editor order. */
  gallery: MediaAsset[];
  /** Show a thumbnail (cover, else first gallery image) in case lists. */
  showImageInList: boolean;
  /** Color of the folded corner on case rows. Omitted means no corner. */
  accent?: ProjectAccent;
  /** Shown in "featured" project grids. */
  featured: boolean;
  /** Ascending sort order. */
  order: number;
  seo: SEO;
}
