# Astro + Headless WordPress foundation

A reusable, static-first website foundation: Astro renders the site, WordPress
with Crocoblock JetEngine will become the headless CMS. Until WordPress is
connected, all content comes from typed local mock data in `src/content/mock/`.

Status: **Phase 2 – website implementation.** Content is a consultancy site for
headless commerce and headless CMS with services and a project portfolio, on
mock data. No final branding and no WordPress integration yet.

## Requirements

- Node.js ≥ 22.23.4 (developed on Node 24)
- npm ≥ 9.6.5

## Getting started

```sh
npm install
cp .env.example .env    # optional; defaults work without it
npm run dev             # http://localhost:4321
```

## Commands

| Command | Action |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run check` | Type-check `.astro` and `.ts` files |
| `npm test` | Run unit tests (Vitest) |
| `npm run build` | Build the static site to `dist/` |
| `npm run preview` | Serve the built site locally |

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `CONTENT_SOURCE` | `mock` | `mock` or `wordpress` (not implemented yet — fails the build) |
| `WORDPRESS_URL` | — | WordPress base URL, server-only |
| `SITE_URL` | `http://localhost:4321` | Public site origin for canonical URLs and the sitemap |
| `QUOTE_API_URL` | — | Public quote submission endpoint (Phase 3) |

## Documentation

- [AGENTS.md](AGENTS.md) — project rules and conventions (also used by AI agents)
- [docs/architecture.md](docs/architecture.md)
- [docs/content-model.md](docs/content-model.md)
- [docs/design-system.md](docs/design-system.md)
- [docs/jetengine-integration.md](docs/jetengine-integration.md)
- [docs/jetengine-content-schema.md](docs/jetengine-content-schema.md)
- [docs/security.md](docs/security.md)
- [docs/deployment.md](docs/deployment.md)
