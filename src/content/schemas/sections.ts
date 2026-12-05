import { z } from 'zod';
import type {
  ContactSection,
  CtaSection,
  FaqSection,
  FeaturesSection,
  HeroSection,
  OffersSection,
  PageSection,
  ProjectGridSection,
  RichTextSection,
  ServicesSection,
} from '@/types/sections';
import { buttonSchema, mediaAssetSchema } from './common';

const sectionId = z
  .string()
  .regex(/^[a-z][a-z0-9-]*$/, 'Section id must be lowercase letters, digits and hyphens');

export const heroSectionSchema: z.ZodType<HeroSection> = z.object({
  id: sectionId,
  type: z.literal('hero'),
  variant: z.enum(['centered', 'split', 'index']).optional(),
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
  variant: z.enum(['grid', 'list', 'facts', 'split', 'columns', 'steps']).optional(),
  title: z.string().optional(),
  intro: z.string().optional(),
  items: z.array(z.object({ title: z.string().min(1), description: z.string(), meta: z.string().optional() })),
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

const slugListSchema = z.array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/));

export const servicesSectionSchema: z.ZodType<ServicesSection> = z.object({
  id: sectionId,
  type: z.literal('services'),
  variant: z.enum(['cards', 'detailed', 'rows']).optional(),
  title: z.string().optional(),
  intro: z.string().optional(),
  serviceSlugs: slugListSchema.optional(),
  action: buttonSchema.optional(),
});

export const offersSectionSchema: z.ZodType<OffersSection> = z.object({
  id: sectionId,
  type: z.literal('offers'),
  variant: z.enum(['panels', 'detailed']).optional(),
  title: z.string().optional(),
  intro: z.string().optional(),
  offerSlugs: slugListSchema.optional(),
  action: buttonSchema.optional(),
});

export const projectGridSectionSchema: z.ZodType<ProjectGridSection> = z.object({
  id: sectionId,
  type: z.literal('project-grid'),
  variant: z.enum(['grid', 'compact', 'rows']).optional(),
  title: z.string().optional(),
  intro: z.string().optional(),
  selection: z.enum(['featured', 'all']),
  limit: z.number().int().positive().optional(),
  action: buttonSchema.optional(),
});

export const contactSectionSchema: z.ZodType<ContactSection> = z.object({
  id: sectionId,
  type: z.literal('contact'),
  variant: z.literal('default').optional(),
  title: z.string().min(1),
  description: z.string().optional(),
});

/** Schema per section type. `satisfies` forces an entry for every type. */
export const sectionSchemas = {
  hero: heroSectionSchema,
  'rich-text': richTextSectionSchema,
  features: featuresSectionSchema,
  faq: faqSectionSchema,
  cta: ctaSectionSchema,
  services: servicesSectionSchema,
  offers: offersSectionSchema,
  'project-grid': projectGridSectionSchema,
  contact: contactSectionSchema,
} satisfies { [K in PageSection['type']]: z.ZodType<Extract<PageSection, { type: K }>> };
