# Architecture

## Overview

```text
            build time                                         browser
┌────────────────────────────────────────────────┐      ┌──────────────────┐
│ Content source (mock files │ WordPress REST)   │      │ Static HTML/CSS  │
│        ↓                                       │      │ (+ islands only  │
│ ContentProvider (mock │ wordpress)             │      │  where needed)   │
│        ↓                                       │ ───▶ │                  │
│ Validation & normalization (Zod)               │ dist │                  │
│        ↓                                       │      │                  │
│ Typed models → Astro pages → components        │      │                  │
└────────────────────────────────────────────────┘      └──────────────────┘
```

- **Rendering:** `output: 'static'`. `astro build` writes plain files to `dist/`
  (directory format: `/om-oss/index.html`) that any Apache/Nginx/CDN can serve.
- **URLs:** `trailingSlash: 'always'` so links, canonical URLs and directory-style
  hosting agree.
- **JavaScript:** content pages ship none. React is installed for future islands;
  Astro only loads the React runtime on pages that hydrate a component.

## Content provider abstraction

`src/content/index.ts` exports `content`, created by `createContentProvider()`
from `CONTENT_SOURCE` and `WORDPRESS_URL` (read via `astro:env/server`).

| Provider | Status | Notes |
|---|---|---|
| `MockContentProvider` | Implemented | Serves `src/content/mock/*`, runs it through the same validation as CMS data |
| `WordPressContentProvider` | Implemented (except posts) | Pages, navigation, site settings, projects and services, tested against real responses; posts throw `ContentSourceError` |

The factory never falls back between sources. `CONTENT_SOURCE=wordpress`
without `WORDPRESS_URL` — or with the stub provider — fails the build.

Only `src/content/index.ts` reads environment variables. Providers, the factory
and the WordPress client take plain arguments, which keeps them unit-testable.

### Validation

`src/content/validation.ts` is the last step of every provider:

- Page shell, posts, navigation and settings must be valid, or a
  `ContentValidationError` lists every issue (path + message).
- Sections are validated one at a time. Unknown types, invalid content and
  duplicate ids are dropped with a `[content]` warning in the build log, so one
  editor mistake degrades a page instead of breaking the whole build.

Each Zod schema is annotated `z.ZodType<Model>`; if a schema and its TypeScript
interface diverge, `npm run check` fails.

## Sections

Pages are ordered lists of typed sections (`src/types/sections.ts`). The
`SectionRenderer` maps each `type` to a component, with an exhaustive `never`
check. Current types: `hero`, `rich-text`, `features`, `faq`, `cta`,
`services`, `project-grid`, `contact`. Variants are
predefined enums, mapped to Tailwind classes inside the component.

## Routing

| Route | Source |
|---|---|
| `/` | `content.getHomepage()` |
| `/[...slug]/` | `content.getPages()` minus the homepage; supports nested slugs (Tjänster, Projekt, Om mig, Kontakt, Integritetspolicy) |
| `/projekt/[slug]/` | `content.getProjects()` — project detail pages |
| `/404.html` | Static, `noindex` |
| `/robots.txt` | Generated endpoint, references the sitemap |
| `/sitemap-index.xml` | `@astrojs/sitemap` |

Blog (`/blogg/`), products (`/produkter/`) and configurator routes are
added with their features. Services are shown as a section on `/tjanster/`
(no detail pages yet).

## SEO

- `resolveSeo()` merges page SEO with `SiteSettings.defaultSeo` (title template,
  description, image) and resolves the canonical URL.
- Canonical URLs always use `site` (`SITE_URL`); canonicals on another origin,
  such as the WordPress domain, are ignored.
- JSON-LD: `Organization` or `Person` (per `SiteSettings.structuredDataType`) on the homepage, `BreadcrumbList` on subpages. Only
  data that exists in content is emitted. `<` is escaped in JSON-LD output.

## Target structure for later phases

Directories from the master instructions that are intentionally **not** created
yet, because nothing needs them:

| Path | Created when |
|---|---|
| `src/features/{catalog,pricing,quotes,search,forms}` | Phase 2–3 feature work (`configurator` exists, see `docs/configurator.md`) |
| `src/components/interactive/` | First React island |
| `src/types/{products,pricing,quotes}.ts` | Product catalog / Phase 3 |
| `src/layouts/BlogLayout.astro`, `src/pages/blogg/` | Blog is required |
| `wordpress/jetengine/` (exports) | When JetEngine config is exported for reuse |
| `tests/e2e/` (Playwright) | User journeys need browser coverage |
| `.github/workflows/` | Phase 5 (CI/CD) |
| `docs/configurator.md`, `docs/pricing-engine.md`, `docs/quote-workflow.md` | Phase 3 design work |

## Planned feature modules (Phase 3, only if required)

- **Configurator:** React island in `src/features/configurator/`, receiving typed
  product configuration as props. Rules engine (`engine/rules.ts`) is declarative
  and separate from pricing.
- **Pricing:** pure functions in `src/features/pricing/engine/`, integer minor
  units, structured `PricingResult` with `pricingVersion`. Client results are
  indicative; the WordPress backend recalculates authoritatively.
- **Quotes:** `QuoteService` interface with a clearly simulated mock
  implementation; production target `POST /wp-json/<namespace>/v1/quote-requests`
  in a custom plugin, storing privately before notifying.

## Key decisions

| Decision | Reason |
|---|---|
| Interfaces in `src/types` + Zod schemas typed against them | Readable models for docs, runtime validation for external data, compiler-enforced sync |
| `astro:env` schema for env vars | Validated at build, prevents server values leaking into client bundles |
| Per-section validation with warnings | Editor mistakes should not take down a whole site build |
| Native `<details>` for FAQ and mobile menu | Accessible, zero JavaScript |
| No sanitizer dependency yet | Only trusted repository HTML exists; add one (e.g. `sanitize-html`) in the WordPress mapper layer in Phase 4 |
| TypeScript 6.x | `@astrojs/check` peer range is `^5 \|\| ^6` |
