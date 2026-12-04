# Content model

Source of truth: `src/types/*.ts` (interfaces) and `src/content/schemas/*.ts`
(runtime validation). This document summarizes them; the code wins on conflict.

## Shared value types

| Type | Fields |
|---|---|
| `MediaAsset` | `url`, `alt` (required; `""` only for decorative images), `width?`, `height?` |
| `Link` | `label`, `href`, `external?` |
| `Button` | `Link` + `variant?: 'primary' \| 'secondary'` |
| `SEO` | `title?`, `description?`, `canonical?`, `image?`, `noindex?` |

`href` must start with `/`, `#`, `mailto:`, `tel:`, `http://` or `https://`.

## Page

| Field | Type | Notes |
|---|---|---|
| `id` | string | Provider-prefixed string (WordPress numeric IDs become strings) |
| `slug` | string | Full path, no leading/trailing slash: `om-oss`, `tjanster/montering` |
| `title` | string | Used for `<h1>` (when no leading hero) and fallback SEO title |
| `seo` | SEO | May be `{}` |
| `sections` | PageSection[] | Ordered |

The homepage is identified by the provider (`getHomepage()`), not by a field.
In WordPress this will map to the "page on front" setting.

## Sections

Common: `id` (lowercase, digits, hyphens; unique per page; used as anchor),
`type`, `variant?`.

| `type` | Variants | Fields |
|---|---|---|
| `hero` | `centered` (default), `split` | `eyebrow?`, `title`, `description?`, `actions?: Button[]`, `image?` |
| `rich-text` | `default`, `narrow` | `title?`, `html` |
| `features` | `grid` (default), `list` | `title?`, `intro?`, `items: {title, description}[]` |
| `faq` | `default` | `title?`, `items: {question, answer}[]` (plain text) |
| `cta` | `default`, `emphasis` | `title`, `description?`, `actions: Button[]` |
| `services` | `cards` (default), `detailed` | `title?`, `intro?`, `serviceSlugs?` (omitted = all, in order), `action?` |
| `project-grid` | `grid` (default), `compact` | `title?`, `intro?`, `selection: 'featured' \| 'all'`, `limit?`, `action?` |
| `contact` | `default` | `title`, `description?` — channels come from SiteSettings |

Collection sections (`services`, `project-grid`) store references, not copies.
`getSectionData()` loads only the collections a page needs, and
`SectionRenderer` passes the selected entries to each component.

## Post

`id`, `slug`, `title`, `excerpt?`, `html`, `publishedAt` (ISO 8601 with offset),
`updatedAt?`, `image?`, `seo`. Providers return posts newest first.

## Service

`id`, `slug` (single segment), `title`, `summary`, `highlights: string[]`,
`technologies: string[]`. Returned in display order.

## Project

| Field | Notes |
|---|---|
| `id`, `slug` | Slug is a single segment; page at `/projekt/<slug>/` |
| `title`, `summary` | Summary is used on cards and as fallback meta description |
| `category` | `{ slug, label }` — future taxonomy `project_category` |
| `tags[]` | Technologies/keywords |
| `industry?`, `challenge?` | |
| `highlights[]` | What was built or delivered |
| `outcome?` | Only real, stated results |
| `links[]` | Public links only — never private repositories |
| `image?` | MediaAsset |
| `featured` | Included in `project-grid` with `selection: 'featured'` |
| `order` | Ascending sort |
| `seo` | |

## Navigation

`{ primary: NavigationItem[]; footer: NavigationItem[] }` where
`NavigationItem = { label, href, external?, children? }`.

## SiteSettings

Public business information only — never credentials or private data.

| Field | Notes |
|---|---|
| `companyName` | Also used as homepage title and `og:site_name` |
| `logo?` | MediaAsset |
| `contact` | `email?`, `phone?` |
| `addresses[]` | `label?`, `street`, `postalCode`, `city`, `country?` |
| `openingHours[]` | Display strings: `days`, `hours` |
| `socialLinks[]` | `platform`, `url` (http/https), `label?` |
| `defaultSeo` | `titleTemplate` (must contain `%s`), `description?`, `image?` |
| `globalCta?` | Button |
| `legalLinks[]` | Link |
| `organizationNumber?` | Shown in footer |
| `structuredDataType?` | `Organization` (default) or `Person` (sole consultant) — drives the homepage JSON-LD |
| `tagline?` | Professional title; footer and `jobTitle` for `Person` |

## Normalization rules (all providers)

- IDs are strings.
- Missing optional values are `undefined`, never `null` or `""` placeholders.
- Media references become `MediaAsset` objects with `alt` text.
- HTML is sanitized before it enters the model.
- Collections are arrays (possibly empty), never `false`/`null`.

The planned JetEngine field mapping for each model is in
`docs/jetengine-content-schema.md`.
