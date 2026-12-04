# JetEngine content schema (proposed)

> **Status:** Services, Projects, project taxonomies and Site settings are
> **configured** in the development installation (2026-12-04) as documented
> below. Pages/sections and navigation are still **proposals**. Verified REST
> value formats (repeaters, switchers, entities) are in `jetengine-integration.md`.

Conventions: field names in `snake_case`, prefixed per content type where
helpful. All fields listed are exposed to REST unless marked private.

## Pages — configured (core `page` + JetEngine meta box "Sidinnehåll och SEO", `meta-1`)

Pages are ordinary WordPress pages. Full path comes from the parent chain
(`buildPagePaths`). The front page is Settings → Reading → static page; the
plugin reports it as `front_page_id`.

| Label | Name | JetEngine type | Normalization → `Page` |
|---|---|---|---|
| SEO-titel | `seo_title` | Text | `seo.title` |
| SEO-beskrivning | `seo_description` | Textarea | `seo.description` |
| Dölj från sökmotorer | `seo_noindex` | Switcher (`"true"`/`"false"`) | `seo.noindex` |
| Sidsektioner | `page_sections` | Repeater (rows below) | `sections` (see `mappers/page.ts`) |

Repeater sub-fields (all strings in REST; lines separated by `\r\n`):

| Label | Name | Type | Used by |
|---|---|---|---|
| Sektionstyp | `section_type` | Select: hero, rich-text, features, faq, cta, services, project-grid, contact | all |
| Ankar-id | `section_id` | Text | all (default `<type>-<n>`, made unique and URL-safe) |
| Variant | `variant` | Text | all (unknown values are dropped with a warning) |
| Överrubrik | `eyebrow` | Text | hero |
| Rubrik | `title` | Text | all |
| Text / ingress | `description` | Textarea | hero, cta, contact; intro for features, services, project-grid |
| Brödtext | `body` | WYSIWYG | rich-text (sanitized with sanitize-html) |
| Punkter | `items` | Textarea, `Rubrik \| Text` per line | features, faq |
| Knappar | `buttons` | Textarea, `Text \| /länk \| primary/secondary` per line | hero, cta; first button for services and project-grid |
| Projekturval | `selection` | Text: `featured` / `all` | project-grid |
| Max antal | `limit` | Number (REST: string) | project-grid |

A page with no sections but with editor content becomes one `rich-text` section.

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

## Navigation — configured (WordPress menus via plugin)

The plugin registers the menu locations "Huvudmeny (webbplats)" and "Sidfot
(webbplats)" (Appearance → Menus). `GET /wp-json/headless/v1/navigation`
returns both menus as trees. Page items become `pagePath()` routes (front page
→ `/`), project items `/projekt/<slug>/`, custom links are used as entered (CMS
origin stripped); taxonomy items are skipped with a warning.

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
