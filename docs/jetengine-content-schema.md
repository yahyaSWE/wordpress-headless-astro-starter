# JetEngine content schema (proposed)

> **Status:** Services, Projects, project taxonomies and Site settings are
> **configured** in the development installation (2026-12-04) as documented
> below. Pages/sections and navigation are still **proposals**. Verified REST
> value formats (repeaters, switchers, entities) are in `jetengine-integration.md`.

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

## Site settings — configured (Options Page `site-settings`)

Admin: `wp-admin/admin.php?page=site-settings`. Storage: default (array in one
option). Access: `manage_options`. Fields have "Show in Rest API" on, which only
exposes them via authenticated `/wp/v2/settings` — see
`jetengine-integration.md` for the public endpoint decision.

| Label | Name | JetEngine type | Req. | Normalization → `SiteSettings` |
|---|---|---|---|---|
| Företagsnamn | `company_name` | Text | yes | `companyName` |
| Yrkestitel / tagline | `tagline` | Text | no | `tagline` |
| E-post | `contact_email` | Text | no | `contact.email` |
| Telefon | `contact_phone` | Text | no | `contact.phone` |
| SEO-titelmall | `seo_title_template` | Text | (validated) | `defaultSeo.titleTemplate`, must contain `%s` |
| Standardbeskrivning (SEO) | `seo_default_description` | Textarea | no | `defaultSeo.description` |
| Standardbild för delning | `seo_default_image` | Media, value format "Array with media ID and URL" | no | `defaultSeo.image` (alt from media library) |
| Global knapp – text | `global_cta_label` | Text | no | `globalCta.label` |
| Global knapp – länk | `global_cta_url` | Text | no | `globalCta.href` (validated link) |
| Typ av aktör | `structured_data_type` | Select: `Organization` (default), `Person` | no | `structuredDataType` |
| Sociala medier | `social_links` | Repeater (`platform` text, `url`) | no | `socialLinks[]`; `platform` lowercased, unknown → `other` |

Not yet modelled in WordPress: addresses, opening hours, logo, legal links,
organization number. Add when needed (the Astro model already supports them).

## Navigation

Options: WordPress menus via a custom endpoint (core does not expose menus
publicly without authentication in all versions — verify), or a repeater on the
settings Options Page (`primary_nav`, `footer_nav`: label, url, children).
Decide after testing.

## Services — configured (CPT `services`, REST `GET /wp/v2/services`)

Supports: title, featured image, page attributes (`menu_order`). No archive.
All fields "Show in Rest API" → `meta.<name>`.

| Label | Name | JetEngine type | Req. | REST schema | Normalization → `Service` |
|---|---|---|---|---|---|
| (core) Title | `title` | core | yes | `title.rendered` | `title` (decode entities) |
| (core) Slug | `slug` | core | yes | `slug` | `slug` |
| Sammanfattning | `service_summary` | Textarea | yes | string | `summary` |
| Typiska uppdrag | `service_highlights` | Repeater (`text`) | no | object | rows → `highlights: string[]` |
| Teknik och plattformar | `service_technologies` | Repeater (`text`) | no | object | rows → `technologies: string[]` |
| (core) Order | `menu_order` | core | no | integer | sort order |

## Projects — configured (CPT `projects`, REST `GET /wp/v2/projects`)

Supports: title, featured image, page attributes. No archive. All fields
"Show in Rest API".

| Label | Name | JetEngine type | Req. | REST schema | Normalization → `Project` |
|---|---|---|---|---|---|
| (core) Title | `title` | core | yes | `title.rendered` | `title` |
| (core) Slug | `slug` | core | yes | `slug` | `slug` (single segment) |
| Sammanfattning | `project_summary` | Textarea | yes | string | `summary` |
| Bransch | `project_industry` | Text | no | string | `industry` (empty → undefined) |
| Utmaningen | `project_challenge` | Textarea | no | string | `challenge` |
| Resultat | `project_outcome` | Text | no | string | `outcome` |
| Utvalt projekt | `project_featured` | Switcher | no | **string** | `featured: boolean` (explicit conversion) |
| Det här byggdes | `project_highlights` | Repeater (`text`) | no | object | `highlights: string[]` |
| Länkar | `project_links` | Repeater (`label`, `url`) | no | object | `links: Link[]`, `external: true` for http(s) |
| (core) Featured image | `featured_media` | core | no | integer (media id) | `image: MediaAsset` (needs `_embed` or media lookup) |
| (core) Order | `menu_order` | core | no | integer | `order` |
| Category | taxonomy `project_category` | hierarchical | yes (editorial) | term ids | first term → `{ slug, label }` |
| Tags | taxonomy `project_tag` | flat | no | term ids | term names → `tags: string[]` |

## Later content types (only when required)

Products, Testimonials, Team Members, FAQs (CPTs);
Materials, Colors, Accessories, Pricing Rules (CPT or CCT); Quote Requests
(private CCT or private CPT, never publicly readable). Each gets a section in
this document before implementation.
