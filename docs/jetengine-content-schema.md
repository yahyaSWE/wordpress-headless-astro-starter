# JetEngine content schema (proposed)

> **Proposal, unverified.** Field types and REST output must be confirmed on a
> real JetEngine installation (see `jetengine-integration.md`). Update the
> "Expected API response" and "Normalization" columns with observed data.

Conventions: field names in `snake_case`, prefixed per content type where
helpful. All fields listed are exposed to REST unless marked private.

## Pages (WordPress core `page` + JetEngine meta box "Page sections")

| Label | Name | Type | Req. | Default | Notes / normalization |
|---|---|---|---|---|---|
| Title | (core) `title` | core | yes | — | `title.rendered` → `Page.title` (decode entities) |
| Slug | (core) `slug` + parent | core | yes | — | Build full path from parent chain → `Page.slug` |
| Sections | `page_sections` | Repeater | no | `[]` | One row per section; `section_type` selects which sub-fields apply (conditional logic) |
| ↳ Section type | `section_type` | Select | yes | — | `hero`, `rich-text`, `features`, `faq`, `cta` |
| ↳ Anchor id | `section_id` | Text | no | `<type>-<index>` | Normalize to lowercase/hyphens |
| ↳ Variant | `variant` | Select | no | first option | Options per type, see content-model.md |
| ↳ Title | `title` | Text | depends | — | |
| ↳ Eyebrow | `eyebrow` | Text | no | — | hero |
| ↳ Description | `description` | Textarea | no | — | hero, cta |
| ↳ Body | `body` | WYSIWYG | no | — | rich-text → sanitize → `html` |
| ↳ Image | `image` | Media | no | — | → `MediaAsset` (url, alt, width, height) |
| ↳ Buttons | `buttons` | Repeater (label, url, style, new tab) | no | `[]` | → `Button[]` |
| ↳ Items | `items` | Repeater (title, text) | no | `[]` | features: `{title, description}`, faq: `{question, answer}` |
| SEO title | `seo_title` | Text | no | — | Or mapped from SEO plugin |
| SEO description | `seo_description` | Textarea | no | — | |
| Social image | `seo_image` | Media | no | — | |
| Noindex | `seo_noindex` | Switcher | no | off | |

Open question: nested repeaters inside a repeater (buttons/items in sections).
If not practical in JetEngine, use one-level fields (e.g. `button_1_*`) or
related "Section" CPT entries ordered by a number field.

## Posts (WordPress core `post`)

Core fields (`title`, `slug`, `content`, `excerpt`, `date`, `modified`,
`featured_media`) plus the SEO fields above. `content.rendered` is sanitized →
`Post.html`.

## Site settings (JetEngine Options Page "Site settings", slug `site-settings`)

| Label | Name | Type | Req. | Notes |
|---|---|---|---|---|
| Company name | `company_name` | Text | yes | |
| Logo | `logo` | Media | no | |
| Email | `contact_email` | Text (email) | no | |
| Phone | `contact_phone` | Text | no | |
| Addresses | `addresses` | Repeater (label, street, postal_code, city, country) | no | |
| Opening hours | `opening_hours` | Repeater (days, hours) | no | |
| Social links | `social_links` | Repeater (platform select, url) | no | |
| Title template | `seo_title_template` | Text | yes | Must contain `%s` |
| Default description | `seo_default_description` | Textarea | no | |
| Default social image | `seo_default_image` | Media | no | |
| Global CTA | `global_cta_label`, `global_cta_url` | Text | no | |
| Legal links | `legal_links` | Repeater (label, url) | no | |
| Organization number | `organization_number` | Text | no | |
| Tagline | `tagline` | Text | no | |
| Structured data type | `structured_data_type` | Select (`Organization`, `Person`) | no | Default `Organization` |

REST exposure of Options Pages must be verified; a read-only custom endpoint
returning only these approved fields may be needed.

## Navigation

Options: WordPress menus via a custom endpoint (core does not expose menus
publicly without authentication in all versions — verify), or a repeater on the
settings Options Page (`primary_nav`, `footer_nav`: label, url, children).
Decide after testing.

## Services (JetEngine CPT `services`, REST base `services`)

| Label | Name | Type | Req. | Notes / normalization |
|---|---|---|---|---|
| Title | (core) `title` | core | yes | → `Service.title` |
| Slug | (core) `slug` | core | yes | |
| Summary | `service_summary` | Textarea | yes | Plain text |
| Highlights | `service_highlights` | Repeater (`text`) | no | → `string[]` |
| Technologies | `service_technologies` | Repeater (`text`) or taxonomy | no | → `string[]` |
| Order | (core) `menu_order` | core | no | Display order |

## Projects (JetEngine CPT `projects`, REST base `projects`)

| Label | Name | Type | Req. | Notes / normalization |
|---|---|---|---|---|
| Title | (core) `title` | core | yes | |
| Slug | (core) `slug` | core | yes | Single segment, `/projekt/<slug>/` |
| Summary | `project_summary` | Textarea | yes | |
| Category | taxonomy `project_category` | Taxonomy (single) | yes | → `{ slug, label }` |
| Tags | taxonomy `project_tag` or repeater | Taxonomy / Repeater | no | → `string[]` |
| Industry | `project_industry` | Text | no | |
| Challenge | `project_challenge` | Textarea | no | |
| Highlights | `project_highlights` | Repeater (`text`) | no | → `string[]` |
| Outcome | `project_outcome` | Text | no | Only stated, real results |
| Links | `project_links` | Repeater (`label`, `url`) | no | → `Link[]`, `external: true` for absolute URLs |
| Image | (core) `featured_media` | core | no | → `MediaAsset` (needs `_embed` or a media lookup — verify) |
| Featured | `project_featured` | Switcher | no (off) | → boolean |
| Order | (core) `menu_order` | core | no | → `order` |

## Later content types (only when required)

Products, Testimonials, Team Members, FAQs (CPTs);
Materials, Colors, Accessories, Pricing Rules (CPT or CCT); Quote Requests
(private CCT or private CPT, never publicly readable). Each gets a section in
this document before implementation.
