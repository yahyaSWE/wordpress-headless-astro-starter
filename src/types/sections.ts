/**
 * Page sections as a discriminated union on `type`. Adding a section type:
 * 1. Add its interface and include it in PageSection.
 * 2. Add its schema in src/content/schemas/sections.ts.
 * 3. Add its component in src/components/sections/ and a branch in SectionRenderer.
 * The compiler reports every place that is missing a case.
 */
import type { Button, MediaAsset } from './content';

interface SectionBase<TType extends string, TVariant extends string> {
  /** Unique within the page. Used as the HTML id (anchor links). */
  id: string;
  type: TType;
  /** Predefined design variant. Omitted means the section's default. */
  variant?: TVariant;
}

/**
 * Variants: `centered` (default); `split` (text beside the image, shows the
 * site's availability line); `index` (text beside a list of jump links, where
 * each action's `note` is shown on the right, e.g. a price).
 */
export interface HeroSection extends SectionBase<'hero', 'centered' | 'split' | 'index'> {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: Button[];
  image?: MediaAsset;
}

export interface RichTextSection extends SectionBase<'rich-text', 'default' | 'narrow'> {
  title?: string;
  /** Trusted or provider-sanitized HTML. */
  html: string;
}

export interface FeatureItem {
  title: string;
  description: string;
  /** Optional third column, e.g. a price ("från 150 000 kr"). */
  meta?: string;
}

/**
 * Variants: `grid` (default), `list`, `facts` (strip of short facts),
 * `split` (intro beside a "label – value" list), `columns` (titled columns
 * with an optional meta line) and `steps` (numbered, ordered list).
 */
export interface FeaturesSection extends SectionBase<'features', 'grid' | 'list' | 'facts' | 'split' | 'columns' | 'steps'> {
  title?: string;
  intro?: string;
  items: FeatureItem[];
}

export interface FaqItem {
  question: string;
  /** Plain text. */
  answer: string;
}

export interface FaqSection extends SectionBase<'faq', 'default'> {
  title?: string;
  items: FaqItem[];
}

export interface CtaSection extends SectionBase<'cta', 'default' | 'emphasis'> {
  title: string;
  description?: string;
  actions: Button[];
}

/**
 * Collection sections reference entries (services, projects) instead of
 * embedding them. The entries are loaded once per page by getSectionData()
 * and passed to the components, so components never fetch data themselves.
 */
export interface ServicesSection extends SectionBase<'services', 'cards' | 'detailed' | 'rows'> {
  title?: string;
  intro?: string;
  /** Service slugs in display order. Omitted means all services. */
  serviceSlugs?: string[];
  action?: Button;
}

/**
 * `rows` shows projects as case rows; with selection "all" and more than one
 * category it also shows a category filter.
 */
export interface ProjectGridSection extends SectionBase<'project-grid', 'grid' | 'compact' | 'rows'> {
  title?: string;
  intro?: string;
  /** "featured" shows projects marked as featured; "all" shows every project. */
  selection: 'featured' | 'all';
  limit?: number;
  action?: Button;
}

/**
 * Ways to engage (Offer entries). `panels` shows them side by side;
 * `detailed` gives each offer its own section, anchored by its slug.
 */
export interface OffersSection extends SectionBase<'offers', 'panels' | 'detailed'> {
  title?: string;
  intro?: string;
  /** Offer slugs in display order. Omitted means all offers. */
  offerSlugs?: string[];
  /** Link to the page with all offers (panels). */
  action?: Button;
}

/** Contact details come from SiteSettings; the section only adds copy. */
export interface ContactSection extends SectionBase<'contact', 'default'> {
  title: string;
  description?: string;
}

export type PageSection =
  | HeroSection
  | RichTextSection
  | FeaturesSection
  | FaqSection
  | CtaSection
  | ServicesSection
  | OffersSection
  | ProjectGridSection
  | ContactSection;

export type SectionType = PageSection['type'];
