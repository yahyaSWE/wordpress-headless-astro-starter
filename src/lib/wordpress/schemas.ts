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
  }),
});

export type WpProject = z.infer<typeof wpProjectSchema>;
export type WpService = z.infer<typeof wpServiceSchema>;
export type WpRepeater = z.infer<typeof wpRepeaterSchema>;
export type WpTerm = z.infer<typeof wpTermSchema>;

/**
 * GET /headless/v1/site-settings from our own plugin
 * (wordpress/plugins/headless-integration). This is a contract we define, so
 * the schema is strict about the version.
 */
export const wpSiteSettingsSchema = z.object({
  // v2 adds front_page_id; v1 (plugin 1.0.0) is still accepted.
  schema_version: z.union([z.literal(1), z.literal(2)]),
  front_page_id: z.number().optional(),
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
