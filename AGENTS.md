# AGENTS.md

Shared instructions for AI coding agents and developers. This is the single
source of truth for project rules; `CLAUDE.md` only points here. Detailed
background lives in `docs/`.

## What this project is

A reusable, static-first Astro foundation for client websites. WordPress with
Crocoblock JetEngine will become the headless CMS (and backend for forms and
quote requests). Until then everything runs on typed local mock data.

Current phase: **Phase 2/4 – website on WordPress.** The site is the owner's
consultancy site (headless commerce and headless CMS) with services and a
project portfolio and two offers (CTO, developer). All content can come from
WordPress + JetEngine (`CONTENT_SOURCE=wordpress`); mock data stays as the
default for development. Design: the "Förslag 1" handoff (see
`docs/design-system.md`). A project configurator demo with example prices
lives at `/konfigurator/` (`docs/configurator.md`); do not extend pricing or
quotes beyond it without requirements. The WordPress content model is documented in
`docs/jetengine-content-schema.md`.

Content rule: project and business facts come from the owner. Never invent
clients, years, results or links; never link private repositories.

## Stack

- Astro 7 (static output), TypeScript (strict, `noUncheckedIndexedAccess`)
- Tailwind CSS 4 via `@tailwindcss/vite`; design tokens in `src/styles/tokens.css`
- Familjen Grotesk via `@fontsource/familjen-grotesk` (self-hosted)
- React 19 for interactive islands only (the configurator)
- Three.js for the configurator's 3D view only (lazy-loaded on that page)
- Zod 4 for runtime validation of content
- Vitest for unit tests
- Not used: ACF, Elementor, JetEngine listings/templates for rendering

TypeScript is pinned to 6.x because `@astrojs/check` does not support 7.x yet.

## Commands

```sh
npm run dev       # http://localhost:4321
npm run check     # astro check (type checking for .astro and .ts)
npm test          # vitest run (live integration tests skipped)
npm run test:integration  # with WORDPRESS_URL set: read the real CMS
npm run package:plugin    # zip wordpress/plugins/headless-integration for upload
npm run build     # static build to dist/
npm run preview   # serve dist/
```

Run `npm run check`, `npm test` and `npm run build` before declaring work done.

For a background dev server: `npx astro dev --background`, then
`npx astro dev stop|status|logs`.

## Directory map

```text
src/
  config/          site.ts (language, locale), features.ts (feature flags)
  types/           Normalized models: content.ts, sections.ts, seo.ts
  content/
    index.ts       `content` — the only import pages use for data
    providers/     ContentProvider interface, mock + WordPress providers, factory
    schemas/       Zod schemas, typed against src/types (compiler catches drift)
    validation.ts  Validates provider output; drops invalid sections with warnings
    section-data.ts Loads entries referenced by collection sections (services, projects)
    mock/          Local structured content (Swedish placeholder text)
  lib/
    wordpress/     REST client, endpoints, raw response schemas, mappers. All WordPress specifics stay here
    seo/           resolveSeo, canonical handling, JSON-LD builders
    utils/         URL helpers
  components/
    ui/            Primitives: Button, Card, Container, SectionWrapper, Breadcrumb, Badge, ContentImage
    projects/      ProjectCard, CaseRow
    services/      ServiceRows
    layout/        Header, Footer
    sections/      One component per section type + SectionRenderer
    seo/           SeoHead, JsonLd
  layouts/         BaseLayout (html/head/header/footer), PageLayout (sections)
  pages/           index, [...slug] (generic pages), projekt/[slug], 404, robots.txt
public/_redirects  Cloudflare Pages redirects (/tjanster/ → /erbjudande/)
  features/
    configurator/  Project configurator demo: catalog, rules, pricing, sharing, 3D scene, React island
  styles/          global.css (Tailwind + token mapping), tokens.css
wordpress/plugins/headless-integration/  Read-only REST endpoints + publish trigger to GitHub; PHP
.github/workflows/ ci.yml (mock build on every push), deploy.yml (WordPress build → Cloudflare Pages)
tests/unit/        Vitest tests (WordPress ones use tests/fixtures/wordpress/)
tests/integration/ Live CMS tests, skipped unless WORDPRESS_URL is set
docs/              Architecture and integration docs
```

Add directories from the target structure in `docs/architecture.md` only when
the code needing them is written. No empty placeholder modules.

## Architecture rules

1. **Data flow:** source → provider → validation → typed model → page → component.
   Components receive typed props; they never fetch data or know about WordPress.
2. **Pages read content only through `content` from `@/content`.** The source is
   chosen by `CONTENT_SOURCE`; switching it must not require UI changes.
3. **Never silently fall back to mock data.** Provider/config errors fail the build
   with a clear message (`ContentSourceError`, `ContentValidationError`).
4. **All WordPress/JetEngine specifics stay in `src/lib/wordpress/` and
   `src/content/providers/wordpress.provider.ts`.** Raw response shapes never leave
   the mapper layer.
5. **Do not invent WordPress/JetEngine endpoints, response shapes or export files.**
   Build them from a real installation's responses (Phase 4).
6. **Read-only content and write operations are separate.** Quote/contact
   submission gets its own service interface (e.g. `QuoteService`) in
   `src/features/`, never methods on `ContentProvider`.
7. **Static first.** No SSR, no server endpoints, no Node backend unless a
   requirement justifies it — document the hosting impact if introduced.
8. **Minimal JavaScript.** Astro components by default. React islands only for real
   interactivity, with the lightest fitting directive (`client:visible`/`client:idle`
   before `client:load`). Prefer native HTML (`<details>`, forms) where it works.
9. **Feature modules** (`src/features/<name>/`) own their components, engine, types
   and services, expose an `index.ts`, and do not import from unrelated features.
   Business logic (pricing, rules) is pure TypeScript, independent of React.

## Content models and sections

- Models live in `src/types/`. Every model has a Zod schema in
  `src/content/schemas/` annotated as `z.ZodType<Model>`.
- Sections are a discriminated union on `type` with an optional, predefined
  `variant`. To add one: type in `types/sections.ts` → schema in
  `schemas/sections.ts` (`sectionSchemas`) → component in `components/sections/` →
  case in `SectionRenderer.astro`. The compiler flags missing pieces.
- No arbitrary CSS, classes or code from the CMS. Presentation options are
  enums mapped to classes in components.
- A hero placed first renders the page `<h1>`; otherwise PageLayout renders it.
  Other sections use `<h2>`/`<h3>`.
- Page `slug` is the full path without slashes (`tjanster/montering`). Use
  `pagePath()` to build links (trailing slash — `trailingSlash: 'always'`).
- HTML fields (`RichTextSection.html`, `Post.html`) must be trusted repository
  content or sanitized by the provider before they enter the model.

## Coding conventions

- English for code, identifiers, comments and docs. Swedish (`sv`) for
  user-facing text by default.
- Import with the `@/` alias (`@/types/content`).
- No `any`. Parse unknown external data with Zod.
- Descriptive names, small single-purpose functions, composition over inheritance.
- Brand values only in `src/styles/tokens.css`; components use token-mapped
  Tailwind utilities (`bg-primary`, `text-muted`, `max-w-site`, `py-section`).
- Do not add dependencies without a concrete need; consult official docs first.
- Do not change unrelated functionality or remove working features silently.

## Security

- Never commit secrets; `.env` is git-ignored, `.env.example` documents variables.
- Env vars are declared in `astro.config.mjs` (`env.schema`). Server-only values use
  `context: 'server'`; only deliberately public values use `context: 'client'`.
- Authenticated WordPress requests run only at build time / server-side.
- Validate all external data; links are restricted to safe protocols.
- Client-side prices and validation are indicative only; the backend recalculates
  and validates authoritatively. Never ship internal costs or margins to the browser.
- Quote records are private; never expose them through public endpoints.
- See `docs/security.md`.

## Pricing and quotes (when Phase 3 starts)

- Money in integer minor units (öre); explicit rounding rules.
- Pricing returns a structured `PricingResult` with breakdown and `pricingVersion`.
- Rules are declarative, typed and versioned; never evaluate code stored in the CMS.
- Mock quote services must be clearly simulated: no real emails or records.

## Testing

- Unit-test business logic, validation, mappers and SEO helpers in `tests/unit/`.
- Inject `fetch` into the WordPress client in unit tests; use the saved fixtures
  in `tests/fixtures/wordpress/` (real responses, host replaced by
  `cms.example.test`). Refresh them when the content model changes.
- Live tests are read-only and opt-in (`WORDPRESS_URL`); never write to the CMS from tests.
- Never send real quote requests, emails or CRM records from tests.

## Astro documentation

- Routing: https://docs.astro.build/en/guides/routing/
- Components: https://docs.astro.build/en/basics/astro-components/
- Framework components / islands: https://docs.astro.build/en/guides/framework-components/
- Environment variables: https://docs.astro.build/en/guides/environment-variables/
- Styling / Tailwind: https://docs.astro.build/en/guides/styling/
- i18n: https://docs.astro.build/en/guides/internationalization/
