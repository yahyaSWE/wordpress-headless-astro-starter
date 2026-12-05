# Deployment

> Nothing is deployed or configured for production yet. Production deployment
> requires explicit approval.

## Build output

`npm run build` produces a fully static `dist/` directory:

- `index.html`, `<slug>/index.html` (directory format, trailing slashes)
- `404.html` — configure the host to serve it for missing paths
  (Apache: `ErrorDocument 404 /404.html`; Nginx: `error_page 404 /404.html;`)
- `robots.txt`, `sitemap-index.xml`, `sitemap-0.xml`
- `_redirects` — Cloudflare Pages redirects (`/tjanster/` → `/erbjudande/`, 301)
- CMS images are downloaded and optimized into `_astro/` at build time
  (`image.domains` = the `WORDPRESS_URL` host), so no HTML links to the CMS
- `_astro/` — hashed assets; cache with `Cache-Control: public, max-age=31536000, immutable`
- HTML: short cache or `no-cache` with revalidation

Set `SITE_URL` to the public production origin at build time; it drives
canonical URLs, the sitemap and Open Graph URLs.

## Hosting options

- **A – Cloudways only:** WordPress app (CMS/backend) + a separate app serving
  `dist/` as static files on the same server.
- **B – Separate frontend:** WordPress on Cloudways; `dist/` on Cloudflare
  Pages/Workers static assets or another static host.
- **C – Dynamic:** only if a future requirement needs SSR/server endpoints.
  Requires an Astro adapter and a Node/edge runtime; document the change first.

## GitHub Actions (implemented)

Two workflows in `.github/workflows/`:

| Workflow | Runs on | Does |
|---|---|---|
| `ci.yml` | every push and pull request | `npm ci` → check → tests → build with **mock** data. No secrets. |
| `deploy.yml` | push to `main`, WordPress content changes (`repository_dispatch: wordpress-content-updated`), manual run | check → tests → live CMS validation (`npm run test:integration`) → build with **WordPress** → output checks → deploy to **Cloudflare Pages** → smoke test of the deployed URL |

- `deploy.yml` is skipped until the repository variable `CLOUDFLARE_PAGES_PROJECT` is set.
- `concurrency: deploy-production` with `cancel-in-progress`: a newer content change replaces an older run, so bursts of edits end in one deployment.
- Any failing step stops before the deploy step, so the previous deployment stays live.
- Deploy: `cloudflare/wrangler-action@v4` (Wrangler 4), `pages deploy dist --project-name=… --branch=main`.

### Configuration

GitHub → repo → Settings → Secrets and variables → Actions:

| Kind | Name | Value |
|---|---|---|
| Secret | `CLOUDFLARE_API_TOKEN` | Cloudflare API token with **Account → Cloudflare Pages → Edit** |
| Secret | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID |
| Variable | `CLOUDFLARE_PAGES_PROJECT` | Pages project name (create it first in Cloudflare) |
| Variable | `WORDPRESS_URL` | CMS base URL |
| Variable | `SITE_URL` | Public site URL, e.g. `https://<project>.pages.dev` (later the custom domain) |

### Publishing from WordPress

The `headless-integration` plugin (≥ 1.2.0, `publish.php`) sends
`repository_dispatch` (`wordpress-content-updated`) to GitHub when published
pages, projects, services or offers change (publish, update, unpublish, trash), when
project categories/tags, menus, the front page or the "Webbplatsinställningar"
options page change. Drafts, autosaves and revisions are ignored. At most one
request per 60 s; later changes inside the window are sent as one batched
request via WP-Cron.

Configure under WordPress → Settings → Publicering (or constants
`HEADLESS_GITHUB_REPO` / `HEADLESS_GITHUB_TOKEN` in `wp-config.php`). The
token is a fine-grained GitHub token for this repository only, with
**Contents: Read and write**. The settings page shows the last dispatch
status and a "Publicera webbplatsen nu" button (also in the admin bar).

Verified 2026-12-05: plugin 1.2.0 installed and configured; "Publicera
webbplatsen nu" triggered `repository_dispatch`, and the Deploy run built from
WordPress and deployed to Cloudflare Pages (`https://headless-2mm.pages.dev`).
Automatic triggers on content changes use the same request.
