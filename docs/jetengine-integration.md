# WordPress + JetEngine integration (Phase 4 plan)

> Status: **content model configured in wp-admin (2026-12-04), no content
> yet, provider not implemented.** "Verified" sections were checked against the
> real site; everything else is still a plan to verify.

## Verified installation (public, unauthenticated reads, 2026-12-04)

Development CMS on a Cloudways temporary app URL (the URL lives in `.env` as
`WORDPRESS_URL`, not in the repository).

| Item | Observed |
|---|---|
| WordPress | 7.1.5 |
| Theme | Twenty Twenty-Five (frontend not used by Astro) |
| JetEngine | Active; REST namespaces `jet-engine/v1`, `jet-engine/v2`, plus `croco/v1` |
| Permalinks | Pretty, so `/wp-json/` routes work |
| Site settings | Title "Johan Blomdahl", timezone `Europe/Stockholm` |
| Indexing | "Discourage search engines" on: pages send `noindex, nofollow` (meta + `X-Robots-Tag`). `/wp-json/` unaffected |
| Page cache | Cloudways cache in front of the frontend (`X-Cache: HIT/MISS`); changes can take a while to show on cached URLs |
| Collection headers | `X-WP-Total`, `X-WP-TotalPages`; CORS also exposes `Jet-Query-Total`, `Jet-Query-Pages` |
| Auth | Application Passwords enabled |
| JetEngine admin API | `jet-engine/v2/*` returns **401** without auth (correct) |
| JetEngine MCP | `jet-engine/v1/mcp` exists, returns **401** without auth |
| Content | Still only the sample page and "Hello world" post |

`jet-engine/v2` contains routes for managing post types, taxonomies, meta
boxes, relations, options pages and queries. Their request formats are not
verified; configuration so far was done in wp-admin.

## Configured content model (verified via public REST schema)

Created in wp-admin. Details of each field are in `jetengine-content-schema.md`.

| Object | Slug / REST route | Notes |
|---|---|---|
| Post type "Projekt" (JetEngine id 1) | `projects` → `GET /wp/v2/projects` | Supports title, thumbnail, page-attributes (`menu_order`). No archive. Taxonomies `project_category`, `project_tag` |
| Post type "Tjänster" (JetEngine id 2) | `services` → `GET /wp/v2/services` | Same supports, no archive |
| Taxonomy "Projektkategorier" | `project_category` → `GET /wp/v2/project_category` | Hierarchical |
| Taxonomy "Projekttaggar" | `project_tag` → `GET /wp/v2/project_tag` | Flat |
| Options page "Webbplatsinställningar" (JetEngine id 3) | admin `?page=site-settings` | Storage: default (one option, array). Access: `manage_options` |

Meta fields appear under `meta` in the post REST response. Schema types as
reported by `OPTIONS /wp/v2/<type>`:

- Text/textarea fields → `string`.
- **Switcher (`project_featured`) → `string`**, not boolean. Expected values
  (e.g. `"true"`/`"false"`) must be checked with real content; the mapper
  must convert explicitly.
- **Repeaters → `object` with `additionalProperties`**, default `[]`. Rows are
  probably keyed objects (`{ "item-0": { "text": "…" } }`), not arrays.
  Verify with real content; the mapper must sort/convert to arrays.

### Site settings are not publicly readable

The options page fields have "Show in Rest API" enabled, but this exposes them
only through core `GET /wp/v2/settings`, which requires `manage_options`
(returns **401** without auth). For the public build there are two options:

1. Small read-only plugin endpoint (preferred), e.g.
   `GET /wp-json/headless/v1/site-settings`, returning only the approved
   public fields, with `permission_callback => '__return_true'`.
2. Authenticated build-time request with an Application Password stored as a
   CI secret (exposes admin-level credentials to CI; less preferred).

### Still to do in WordPress

- Delete the sample page and post when real content exists.
- Enter content (services, projects, categories, site settings), then save
  real REST responses as fixtures.

## Boundary

All WordPress-specific code lives in:

- `src/lib/wordpress/client.ts` — REST client (implemented, tested with mocks):
  `/wp-json` URL building (subdirectory installs supported), configurable timeout
  (default 10 s), `X-WP-Total`/`X-WP-TotalPages` pagination, `per_page=100`,
  typed `WordPressRequestError` with status and URL.
- `src/lib/wordpress/endpoints.ts` — WordPress **core** routes only.
- `src/lib/wordpress/mappers/` — to be created: one mapper per model, input
  `unknown`, output the normalized model.
- `src/content/providers/wordpress.provider.ts` — stub that throws for now.

UI components and pages must not change when the provider is implemented.

## Implementation steps

1. Get access to a staging WordPress with JetEngine. Record WordPress, JetEngine
   and PHP versions here.
2. Create the content types and fields from `docs/jetengine-content-schema.md`,
   adjusting to what JetEngine actually supports.
3. Enable REST exposure for each CPT/meta field ("Show in REST API") and verify
   which fields appear in `/wp/v2/<type>` responses and in what format
   (repeaters, media fields, relations, options pages).
4. Save representative raw responses as test fixtures in
   `tests/fixtures/wordpress/` (anonymized).
5. Write mappers + unit tests against those fixtures. Sanitize HTML fields in the
   mapper (add a sanitizer such as `sanitize-html` at this point).
6. Implement `WordPressContentProvider` method by method. Memoize settings and
   navigation per build.
7. Decide whether a small custom plugin
   (`wordpress/plugins/headless-integration/`) is needed for: options-page data,
   menus, a combined page+sections endpoint, front-page detection, or quote
   submission.
8. Export JetEngine configuration from the real installation into
   `wordpress/jetengine/exports/` for reuse between sites.

## Open questions to answer from the real installation

- How are JetEngine repeater fields serialized in REST responses?
- Do media fields return IDs, URLs or arrays? Is `_embed` needed?
- Are Options Pages exposed via REST, or is a custom endpoint required?
- How are JetEngine Relations exposed (REST endpoint, meta, or custom)?
- Best way to model ordered, typed page sections: one repeater with conditional
  fields per section type vs. related "section" posts vs. a custom endpoint.
  Choose the simplest maintainable option after testing editor UX.
- Which SEO plugin (if any) and how its fields are exposed.

## API contract expectations (to verify)

| Purpose | Expected route | Auth |
|---|---|---|
| Pages | `GET /wp-json/wp/v2/pages` (core) | Public |
| Posts | `GET /wp-json/wp/v2/posts` (core) | Public |
| Media | `GET /wp-json/wp/v2/media` (core) | Public |
| CPTs | `GET /wp-json/wp/v2/<rest_base>` (when exposed) | Public |
| Settings / navigation | To be decided (options page or custom endpoint) | Public, approved fields only |
| Quote submission | `POST /wp-json/<namespace>/v1/quote-requests` (custom plugin) | Public write, validated, rate-limited |

## Rules

- Never fall back to mock data on WordPress errors; fail the build with
  diagnostics.
- Authenticated requests (drafts, private data) only at build time with
  credentials from CI secrets; never in client code.
- Only explicitly approved public fields leave WordPress.
- Canonicals and links in CMS content are rewritten to the public Astro origin
  where needed; the WordPress frontend should be `noindex` (without blocking
  `/wp-json` or `/wp-content/uploads`).
- Do not use Elementor, JetThemeCore, JetElements or JetEngine Listings for the
  frontend. Do not use ACF.
