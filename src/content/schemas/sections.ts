import { z } from 'zod';
import type {
  CtaSection,
  FaqSection,
  FeaturesSection,
  HeroSection,
  PageSection,
  RichTextSection,
} from '@/types/sections';
import { buttonSchema, mediaAssetSchema } from './common';

const sectionId = z
  .string()
  .regex(/^[a-z][a-z0-9-]*$/, 'Section id must be lowercase letters, digits and hyphens');

export const heroSectionSchema: z.ZodType<HeroSection> = z.object({
  id: sectionId,
  type: z.literal('hero'),
  variant: z.enum(['centered', 'split']).optional(),
  eyebrow: z.string().optional(),
  title: z.string().min(1),
  description: z.string().optional(),
  actions: z.array(buttonSchema).optional(),
  image: mediaAssetSchema.optional(),
});

export const richTextSectionSchema: z.ZodType<RichTextSection> = z.object({
  id: sectionId,
  type: z.literal('rich-text'),
  variant: z.enum(['default', 'narrow']).optional(),
  title: z.string().optional(),
  html: z.string(),
});

export const featuresSectionSchema: z.ZodType<FeaturesSection> = z.object({
  id: sectionId,
  type: z.literal('features'),
  variant: z.enum(['grid', 'list']).optional(),
  title: z.string().optional(),
  intro: z.string().optional(),
  items: z.array(z.object({ title: z.string().min(1), description: z.string() })),
});

export const faqSectionSchema: z.ZodType<FaqSection> = z.object({
  id: sectionId,
  type: z.literal('faq'),
  variant: z.literal('default').optional(),
  title: z.string().optional(),
  items: z.array(z.object({ question: z.string().min(1), answer: z.string().min(1) })),
});

export const ctaSectionSchema: z.ZodType<CtaSection> = z.object({
  id: sectionId,
  type: z.literal('cta'),
  variant: z.enum(['default', 'emphasis']).optional(),
  title: z.string().min(1),
  description: z.string().optional(),
  actions: z.array(buttonSchema),
});

/** Schema per section type. `satisfies` forces an entry for every type. */
export const sectionSchemas = {
  hero: heroSectionSchema,
  'rich-text': richTextSectionSchema,
  features: featuresSectionSchema,
  faq: faqSectionSchema,
  cta: ctaSectionSchema,
} satisfies { [K in PageSection['type']]: z.ZodType<Extract<PageSection, { type: K }>> };
