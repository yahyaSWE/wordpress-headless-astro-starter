# JetEngine content schema (proposed)

> **Status:** Pages, Services, Projects, Offers, project taxonomies, Site
> settings and navigation are **configured** in the development installation as
> documented below (offers and the design fields added 2026-12-05). Verified REST
> value formats (repeaters, switchers, entities) are in `jetengine-integration.md`.
> New textareas use JetEngine's "Plain text" value format; lines arrive
> separated by `
`.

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
| Sektionstyp | `section_type` | Select: hero, rich-text, features, faq, cta, services, offers, project-grid, contact | all |
| Ankar-id | `section_id` | Text | all (default `<type>-<n>`, made unique and URL-safe) |
| Variant | `variant` | Text | all (unknown values are dropped with a warning). hero: centered/split/index · features: grid/list/facts/split/columns/steps · services: cards/detailed/rows · offers: panels/detailed · project-grid: grid/compact/rows · cta: default/emphasis |
| Överrubrik | `eyebrow` | Text | hero |
| Rubrik | `title` | Text | all |
| Text / ingress | `description` | Textarea | hero, cta, contact; intro for features, services, offers, project-grid (blank line = new paragraph in features `split`) |
| Brödtext | `body` | WYSIWYG | rich-text (sanitized with sanitize-html) |
| Punkter | `items` | Textarea, `Rubrik \| Text` per line (features also `Rubrik \| Text \| Extra`, e.g. a price) | features, faq; offers: optional offer slugs, one per line |
| Knappar | `buttons` | Textarea, `Text \| /länk \| primary/secondary` per line; any other third part is a note (hero `index`: shown beside the jump link, e.g. a price) | hero, cta; first button for services, offers and project-grid |
| Projekturval | `selection` | Text: `featured` / `all` | project-grid |
| Max antal | `limit` | Number (REST: string) | project-grid |

A page with no sections but with editor content becomes one `rich-text` section.
A hero uses the page's **featured image** (core field, `_embed=wp:featuredmedia`);
the `split` variant shows it beside the text. The contact panel is a `cta`
section with variant `emphasis` and Ankar-id `kontakt`; offer buttons and
`#kontakt` links point to it. Case pages (`/projekt/<slug>/`) repeat the last
`cta` section of the page `projekt`.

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
| Tillgänglighet | `availability` | Text | no | `availability` (status line in hero `split`; plugin ≥ 1.3.0, schema_version 3) |
| Sociala medier | `social_links` | Repeater (`platform` text, `url`) | no | `socialLinks[]`; `platform` lowercased (facebook, instagram, linkedin, youtube, x, tiktok, github), unknown → `other` |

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
| Kort text (fetstil i listan) | `service_lead` | Text | no | string | `lead` (falls back to summary) |
| Lång text | `service_description` | Textarea | no | string | `description` |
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
| Min roll | `project_role` | Text | no | string | `role` |
| Lösningen | `project_solution` | Textarea | no | string | `solution` |
| Kort text för case-listan | `project_excerpt` | Textarea | no | string | `excerpt` (falls back to summary) |
| Färg (hörn i case-listan) | `project_color` | Select: red, orange, beige, blue, green, purple; placeholder "Ingen färg" | no | string | `accent` (folded corner on case rows; unknown values ignored) |
| Utvalt projekt | `project_featured` | Switcher | no | **string** | `featured: boolean` (explicit conversion) |
| Det här byggdes | `project_highlights` | Repeater (`text`) | no | object | `highlights: string[]` |
| Länkar | `project_links` | Repeater (`label`, `url`) | no | object | `links: Link[]`, `external: true` for http(s) |
| Bilder (galleri) | `project_gallery` | Gallery, value format "Media ID" | no | array of id strings (`["50"]`, empty `[]`) | `gallery: MediaAsset[]` in editor order; resolved with one `GET /wp/v2/media?include=…` per 100 ids; missing ids are skipped with a warning. Alt text and caption come from the media library |
| Visa bild i case-listan | `project_list_image` | Switcher | no | **string** | `showImageInList: boolean` (thumbnail of the cover in the case list) |
| (core) Featured image | `featured_media` | core | no | integer (media id) | `image: MediaAsset` (needs `_embed` or media lookup); the case page cover, else the first gallery image |
| (core) Order | `menu_order` | core | no | integer | `order` |
| Category | taxonomy `project_category` | hierarchical | yes (editorial) | term ids | first term → `{ slug, label }` |
| Tags | taxonomy `project_tag` | flat | no | term ids | term names → `tags: string[]` |

## Offers — configured (CPT `offers` "Erbjudanden", REST `GET /wp/v2/offers`)

Ways to engage the consultant. Supports: title, page attributes (`menu_order`).
No archive. All fields "Show in Rest API". The slug is the anchor on the offer
page (`#som-cto`).

| Label | Name | JetEngine type | Req. | Normalization → `Offer` |
|---|---|---|---|---|
| Sammanfattning | `offer_summary` | Textarea | yes | `summary` (panels) |
| Ingress (Erbjudande-sidan) | `offer_lead` | Textarea | no | `lead` (detailed; falls back to summary) |
| Punkter (en per rad) | `offer_points` | Textarea | no | `points[]` |
| Pris | `offer_price` | Text | no | `price` |
| Prisnotering | `offer_price_note` | Text | no | `priceNote` |
| Det här tar jag ansvar för | `offer_responsibilities` | Textarea, `Rubrik \| Text` per line | no | `responsibilities[]` |
| Passar när (en per rad) | `offer_fits` | Textarea | no | `fits[]` |
| Notering | `offer_note` | Textarea | no | `note` |
| Knapptext | `offer_action_label` | Text | no | `actionLabel` (links to the contact panel) |
| Ton | `offer_tone` | Select: `light` (default), `dark` | no | `tone` |
| Visa tjänster under erbjudandet | `offer_show_services` | Switcher | no | `showServices` (lists all services as rows) |

## Later content types (only when required)

Products, Testimonials, Team Members, FAQs (CPTs);
Materials, Colors, Accessories, Pricing Rules (CPT or CCT); Quote Requests
(private CCT or private CPT, never publicly readable). Each gets a section in
this document before implementation.
