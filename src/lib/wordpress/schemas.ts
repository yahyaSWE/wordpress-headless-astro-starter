import { z } from 'zod';

/**
 * Runtime shapes of raw WordPress REST responses, limited to the fields the
 * mappers read. Verified against the real installation; raw examples live in
 * tests/fixtures/wordpress/. Unknown extra fields are ignored (z.object strips).
 *
 * These describe external data only. Internal models are in src/types/.
 */

/** JetEngine repeater: keyed rows when filled, "" when empty (verified). */
export const wpRepeaterSchema = z.union([z.record(z.string(), z.record(z.string(), z.unknown())), z.literal(''), z.array(z.unknown())]);

const renderedSchema = z.object({ rendered: z.string() });

export const wpTermSchema = z.object({
  id: z.number(),
  slug: z.string(),
  name: z.string(),
  taxonomy: z.string(),
});

/** Core media object as embedded via `_embed=wp:featuredmedia`. */
export const wpEmbeddedMediaSchema = z.object({
  source_url: z.string(),
  alt_text: z.string().optional().default(''),
  media_details: z
    .object({
      width: z.number().optional(),
      height: z.number().optional(),
    })
    .partial()
    .optional(),
});

const embeddedSchema = z
  .object({
    // One array per taxonomy (verified).
    'wp:term': z.array(z.array(wpTermSchema)).optional(),
    // Not yet verified on this installation (no media uploaded); parsed leniently.
    'wp:featuredmedia': z.array(z.unknown()).optional(),
  })
  .optional();

export const wpProjectSchema = z.object({
  id: z.number(),
  slug: z.string(),
  status: z.string(),
  title: renderedSchema,
  menu_order: z.number(),
  featured_media: z.number(),
  meta: z.object({
    project_summary: z.string(),
    project_industry: z.string(),
    project_challenge: z.string(),
    project_outcome: z.string(),
    project_featured: z.string(),
    project_highlights: wpRepeaterSchema,
    project_links: wpRepeaterSchema,
    // Added 2026-12 (design handoff); absent on older installations.
    project_excerpt: z.string().optional().default(''),
    project_role: z.string().optional().default(''),
    project_solution: z.string().optional().default(''),
    project_color: z.string().optional().default(''),
    // Gallery field, value format "Media ID": ["50", …], empty [] (verified).
    project_gallery: z.union([z.array(z.union([z.string(), z.number()])), z.literal('')]).optional().default([]),
    project_list_image: z.string().optional().default(''),
  }),
  _embedded: embeddedSchema,
});

export const wpServiceSchema = z.object({
  id: z.number(),
  slug: z.string(),
  status: z.string(),
  title: renderedSchema,
  menu_order: z.number(),
  meta: z.object({
    service_summary: z.string(),
    service_highlights: wpRepeaterSchema,
    service_technologies: wpRepeaterSchema,
    // Added 2026-12 (design handoff); absent on older installations.
    service_lead: z.string().optional().default(''),
    service_description: z.string().optional().default(''),
  }),
});

/** JetEngine CPT "offers" (ways to engage). Text fields; lists are one entry per line. */
export const wpOfferSchema = z.object({
  id: z.number(),
  slug: z.string(),
  status: z.string(),
  title: renderedSchema,
  menu_order: z.number(),
  meta: z.object({
    offer_summary: z.string(),
    offer_lead: z.string().optional().default(''),
    offer_points: z.string().optional().default(''),
    offer_price: z.string().optional().default(''),
    offer_price_note: z.string().optional().default(''),
    offer_responsibilities: z.string().optional().default(''),
    offer_fits: z.string().optional().default(''),
    offer_note: z.string().optional().default(''),
    offer_action_label: z.string().optional().default(''),
    offer_tone: z.string().optional().default(''),
    offer_show_services: z.string().optional().default(''),
  }),
});

export type WpProject = z.infer<typeof wpProjectSchema>;

/**
 * GET /wp/v2/media?include=…&_fields=id,source_url,alt_text,caption,media_details
 * (verified; raw example in tests/fixtures/wordpress/media.json).
 */
export const wpMediaSchema = z.object({
  id: z.number(),
  source_url: z.string(),
  alt_text: z.string().optional().default(''),
  caption: z.object({ rendered: z.string() }).optional(),
  media_details: z
    .object({ width: z.number().optional(), height: z.number().optional() })
    .partial()
    .optional(),
});

export type WpMedia = z.infer<typeof wpMediaSchema>;
export type WpService = z.infer<typeof wpServiceSchema>;
export type WpOffer = z.infer<typeof wpOfferSchema>;
export type WpRepeater = z.infer<typeof wpRepeaterSchema>;
export type WpTerm = z.infer<typeof wpTermSchema>;

/**
 * GET /headless/v1/site-settings from our own plugin
 * (wordpress/plugins/headless-integration). This is a contract we define, so
 * the schema is strict about the version.
 */
export const wpSiteSettingsSchema = z.object({
  // v2 adds front_page_id, v3 availability; v1 (plugin 1.0.0) is still accepted.
  schema_version: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  front_page_id: z.number().optional(),
  availability: z.string().optional().default(''),
  company_name: z.string(),
  tagline: z.string(),
  contact_email: z.string(),
  contact_phone: z.string(),
  seo_title_template: z.string(),
  seo_default_description: z.string(),
  seo_default_image: z
    .object({
      url: z.string(),
      alt: z.string(),
      width: z.number().nullable(),
      height: z.number().nullable(),
    })
    .nullable(),
  global_cta: z.object({ label: z.string(), url: z.string() }).nullable(),
  structured_data_type: z.enum(['Organization', 'Person']),
  social_links: z.array(z.object({ platform: z.string(), url: z.string() })),
});

export type WpSiteSettings = z.infer<typeof wpSiteSettingsSchema>;

/** Core page as returned by GET /wp/v2/pages, with the JetEngine meta box "Sidinnehåll och SEO". */
export const wpPageSchema = z.object({
  id: z.number(),
  slug: z.string(),
  status: z.string(),
  parent: z.number(),
  menu_order: z.number(),
  title: renderedSchema,
  content: renderedSchema.extend({ protected: z.boolean().optional() }),
  featured_media: z.number().optional().default(0),
  _embedded: embeddedSchema,
  meta: z
    .object({
      page_sections: wpRepeaterSchema.optional().default(''),
      seo_title: z.string().optional().default(''),
      seo_description: z.string().optional().default(''),
      seo_noindex: z.string().optional().default(''),
    })
    .partial()
    .default({}),
});

/** GET /headless/v1/navigation from our own plugin. */
type WpMenuItemShape = {
  id: number;
  label: string;
  type: string;
  object: string;
  object_id: number;
  object_slug: string;
  url: string;
  new_tab: boolean;
  children: WpMenuItemShape[];
};

export const wpMenuItemSchema: z.ZodType<WpMenuItemShape> = z.lazy(() =>
  z.object({
    id: z.number(),
    label: z.string(),
    type: z.string(),
    object: z.string(),
    object_id: z.number(),
    object_slug: z.string(),
    url: z.string(),
    new_tab: z.boolean(),
    children: z.array(wpMenuItemSchema),
  }),
);

export const wpNavigationSchema = z.object({
  schema_version: z.literal(1),
  primary: z.array(wpMenuItemSchema),
  footer: z.array(wpMenuItemSchema),
});

export type WpPage = z.infer<typeof wpPageSchema>;
export type WpMenuItem = WpMenuItemShape;
export type WpNavigation = z.infer<typeof wpNavigationSchema>;
