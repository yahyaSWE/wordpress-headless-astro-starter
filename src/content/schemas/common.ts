import { z } from 'zod';
import type { Button, Link, MediaAsset } from '@/types/content';
import type { SEO } from '@/types/seo';

/**
 * Runtime schemas for the normalized models. Each schema is annotated with its
 * TypeScript model, so the compiler fails if the two drift apart.
 */

/** Root-relative path, anchor, mailto:/tel: or http(s) URL. Rejects javascript: etc. */
export const hrefSchema = z
  .string()
  .min(1)
  .refine((value) => /^(\/|#|mailto:|tel:|https?:\/\/)/i.test(value), {
    message: 'Unsupported link format',
  });

export const mediaAssetSchema: z.ZodType<MediaAsset> = z.object({
  url: z.string().min(1),
  alt: z.string(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  caption: z.string().optional(),
});

export const linkSchema: z.ZodType<Link> = z.object({
  label: z.string().min(1),
  href: hrefSchema,
  external: z.boolean().optional(),
});

export const buttonSchema: z.ZodType<Button> = z.object({
  label: z.string().min(1),
  href: hrefSchema,
  external: z.boolean().optional(),
  variant: z.enum(['primary', 'secondary']).optional(),
  note: z.string().optional(),
});

export const seoSchema: z.ZodType<SEO> = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  canonical: z.string().optional(),
  image: mediaAssetSchema.optional(),
  noindex: z.boolean().optional(),
});
