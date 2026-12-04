# Deployment

> Nothing is deployed or configured for production yet. Production deployment
> requires explicit approval.

## Build output

`npm run build` produces a fully static `dist/` directory:

- `index.html`, `<slug>/index.html` (directory format, trailing slashes)
- `404.html` — configure the host to serve it for missing paths
  (Apache: `ErrorDocument 404 /404.html`; Nginx: `error_page 404 /404.html;`)
- `robots.txt`, `sitemap-index.xml`, `sitemap-0.xml`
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

## Planned GitHub Actions pipeline (Phase 5)

1. `npm ci`
2. `npm run check`
3. `npm test`
4. Fetch CMS content (implicit in the build with `CONTENT_SOURCE=wordpress`)
5. Content validation (part of the build — invalid content fails it)
6. `npm run build`
7. Deploy `dist/` (SFTP/rsync to Cloudways, or `wrangler` for Cloudflare)
8. Smoke-test key URLs

Secrets (`WORDPRESS_URL`, any API credentials, deploy keys) go in GitHub
Actions secrets/environments only. A failed build never replaces the live site.

## Publishing workflow (Phase 5)

WordPress publish/update/unpublish/delete of pages, posts, products, pricing,
settings or navigation → authenticated webhook → `repository_dispatch` in
GitHub → pipeline above. Skip autosaves and revisions; debounce bursts of
edits. Draft previews are a separate, optional feature and must not expose
unpublished content publicly.
