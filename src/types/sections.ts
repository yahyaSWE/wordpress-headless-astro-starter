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

export interface HeroSection extends SectionBase<'hero', 'centered' | 'split'> {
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
}

export interface FeaturesSection extends SectionBase<'features', 'grid' | 'list'> {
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

export type PageSection =
  | HeroSection
  | RichTextSection
  | FeaturesSection
  | FaqSection
  | CtaSection;

export type SectionType = PageSection['type'];
