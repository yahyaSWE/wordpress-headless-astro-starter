import { z } from 'zod';
import { projectAccents, type Navigation, type NavigationItem, type Offer, type Post, type Project, type Service, type SiteSettings } from '@/types/content';
import { buttonSchema, hrefSchema, linkSchema, mediaAssetSchema, seoSchema } from './common';

/** Full path without leading/trailing slashes; "" is not allowed. */
export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/, 'Invalid slug');

/**
 * Page shell. Sections are validated one by one in validation.ts so that a
 * single broken section does not take down the whole page.
 */
export const pageShellSchema = z.object({
  id: z.string().min(1),
  slug: slugSchema,
  title: z.string().min(1),
  seo: seoSchema,
  sections: z.array(z.unknown()),
});

export const postSchema: z.ZodType<Post> = z.object({
  id: z.string().min(1),
  slug: slugSchema,
  title: z.string().min(1),
  excerpt: z.string().optional(),
  html: z.string(),
  publishedAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }).optional(),
  image: mediaAssetSchema.optional(),
  seo: seoSchema,
});

const navigationItemSchema: z.ZodType<NavigationItem> = z.lazy(() =>
  z.object({
    label: z.string().min(1),
    href: hrefSchema,
    external: z.boolean().optional(),
    children: z.array(navigationItemSchema).optional(),
  }),
);

export const navigationSchema: z.ZodType<Navigation> = z.object({
  primary: z.array(navigationItemSchema),
  footer: z.array(navigationItemSchema),
});

export const siteSettingsSchema: z.ZodType<SiteSettings> = z.object({
  companyName: z.string().min(1),
  logo: mediaAssetSchema.optional(),
  contact: z.object({
    email: z.email().optional(),
    phone: z.string().optional(),
  }),
  addresses: z.array(
    z.object({
      label: z.string().optional(),
      street: z.string().min(1),
      postalCode: z.string().min(1),
      city: z.string().min(1),
      country: z.string().optional(),
    }),
  ),
  openingHours: z.array(z.object({ days: z.string().min(1), hours: z.string().min(1) })),
  socialLinks: z.array(
    z.object({
      platform: z.enum(['facebook', 'instagram', 'linkedin', 'youtube', 'x', 'tiktok', 'github', 'other']),
      url: z.url({ protocol: /^https?$/ }),
      label: z.string().optional(),
    }),
  ),
  defaultSeo: z.object({
    titleTemplate: z.string().includes('%s'),
    description: z.string().optional(),
    image: mediaAssetSchema.optional(),
  }),
  globalCta: buttonSchema.optional(),
  legalLinks: z.array(linkSchema),
  organizationNumber: z.string().optional(),
  structuredDataType: z.enum(['Organization', 'Person']).optional(),
  tagline: z.string().optional(),
  availability: z.string().optional(),
});

/** Single path segment. */
const segmentSlugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid slug');

export const serviceSchema: z.ZodType<Service> = z.object({
  id: z.string().min(1),
  slug: segmentSlugSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  highlights: z.array(z.string().min(1)),
  technologies: z.array(z.string().min(1)),
  lead: z.string().optional(),
  description: z.string().optional(),
});

export const offerSchema: z.ZodType<Offer> = z.object({
  id: z.string().min(1),
  slug: segmentSlugSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  lead: z.string().optional(),
  points: z.array(z.string().min(1)),
  price: z.string().optional(),
  priceNote: z.string().optional(),
  responsibilities: z.array(z.object({ title: z.string().min(1), description: z.string() })),
  fits: z.array(z.string().min(1)),
  note: z.string().optional(),
  actionLabel: z.string().optional(),
  tone: z.enum(['dark', 'light']),
  showServices: z.boolean(),
  order: z.number().int(),
});

export const projectSchema: z.ZodType<Project> = z.object({
  id: z.string().min(1),
  slug: segmentSlugSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  category: z.object({ slug: segmentSlugSchema, label: z.string().min(1) }),
  tags: z.array(z.string().min(1)),
  industry: z.string().optional(),
  excerpt: z.string().optional(),
  role: z.string().optional(),
  challenge: z.string().optional(),
  solution: z.string().optional(),
  highlights: z.array(z.string().min(1)),
  outcome: z.string().optional(),
  links: z.array(linkSchema),
  image: mediaAssetSchema.optional(),
  gallery: z.array(mediaAssetSchema),
  showImageInList: z.boolean(),
  accent: z.enum(projectAccents).optional(),
  featured: z.boolean(),
  order: z.number().int(),
  seo: seoSchema,
});
