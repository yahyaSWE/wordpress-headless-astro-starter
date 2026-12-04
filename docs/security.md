# Security

## In place (Phase 1)

- **Secrets:** `.env` and `.env.production` are git-ignored; `.env.example`
  lists variables without values.
- **Env isolation:** variables are declared in `astro.config.mjs`
  (`env.schema`). `CONTENT_SOURCE` and `WORDPRESS_URL` are `context: 'server'`
  and cannot be imported into client code. Only `QUOTE_API_URL` is public.
- **External data validation:** every provider result passes Zod validation
  (`src/content/validation.ts`). Links must use `/`, `#`, `mailto:`, `tel:` or
  `http(s):` — `javascript:` and similar are rejected.
- **HTML:** `set:html` is only used for trusted repository HTML. CMS HTML must
  be sanitized in the mapper before entering the model (Phase 4).
- **JSON-LD:** serialized with `<` escaped to prevent `</script>` injection.
- **External links:** `rel="noopener noreferrer"`.
- **No silent fallback:** content source errors fail the build.
- **Static output:** no runtime server, no exposed stack traces.

## Required before production (Phases 3–5)

WordPress / API:

- REST `permission_callback` on every custom route; explicit public vs private.
- Quote records private by default; no unauthenticated read endpoint.
- Server-side validation of all submitted fields and configurations;
  authoritative price recalculation.
- Spam protection (e.g. Cloudflare Turnstile, verified server-side), rate
  limiting, duplicate-submission protection (idempotency key).
- CORS limited to the Astro origin — not a substitute for authorization.
- CSRF protection (nonces) for authenticated state-changing operations.
- Restrict admin access (strong passwords, 2FA, limited roles); keep WordPress,
  JetEngine and plugins updated.
- `noindex` the WordPress frontend without blocking `/wp-json` or uploads.
- File uploads: allowlist types, size limits, store outside executable paths.

Frontend / hosting:

- HTTPS only, HSTS.
- Security headers on the static host: `Content-Security-Policy`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy`,
  `Permissions-Policy`, `frame-ancestors`.
- Deployment and webhook credentials only in CI secrets.
- `npm audit` / Dependabot in CI.

## Privacy (GDPR-oriented)

- Collect only what a form needs; separate optional marketing consent.
- Link a privacy notice and record its version with each submission.
- Define retention periods and a deletion workflow for quote/contact records.
- Do not persist personal data in browser storage without a documented reason.
- These technical measures alone do not make the site GDPR compliant.
