# WordPress + JetEngine integration (Phase 4 plan)

> Status: **complete for the current site (2026-12-04).** Pages, navigation,
> site settings, projects and services come from WordPress;
> `CONTENT_SOURCE=wordpress npm run build` builds the whole site without
> warnings. Posts (blog) are not implemented.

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
| Content | 3 projects (Joart Commerce, Garageexperten, Offertdirekt), 1 service (Headless commerce), 2 project categories, 9 tags. Sample page/post still present |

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

Meta fields appear under `meta` in the post REST response. Verified with real
content — raw responses are saved in `tests/fixtures/wordpress/` (host replaced
by `cms.example.test`):

| Aspect | Observed format | Mapper rule |
|---|---|---|
| Text / textarea | `string`; empty field → `""` | `""` → `undefined` |
| Switcher (`project_featured`) | `"true"` / `"false"` (string) | `value === "true"` |
| Repeater with rows | `{ "item-0": { "text": "…" }, "item-1": {…} }` | `Object.values()` in key order → array |
| **Empty repeater** | **`""`** (empty string), not `[]` or `{}` | treat non-object as empty list |
| URLs in repeaters | `&` stored as **`&amp;`** (`…?id=…&amp;hl=sv`) | decode HTML entities |
| Title | `title.rendered` (HTML-encoded) | decode entities |
| Taxonomies | `project_category: [2]`, `project_tag: [5,6,4]` (ids only) | use `?_embed=wp:term` |
| Embedded terms | `_embedded["wp:term"]` = array per taxonomy of `{ id, slug, name, taxonomy }` | names are HTML-encoded (`AI &amp; automation`) — decode |
| Tag order | alphabetical by name, not the order entered | accept; don't rely on order |
| Ordering | `?orderby=menu_order&order=asc` works (page-attributes support) | request sorted |
| Featured image | `featured_media: 0` when unset | `0` → no image; otherwise `_embed=wp:featuredmedia` |
| Collection | `X-WP-Total` / `X-WP-TotalPages` headers present | client `getAll()` paginates |

Recommended request for projects:
`GET /wp/v2/projects?per_page=100&orderby=menu_order&order=asc&_embed=wp:term,wp:featuredmedia`

### Site settings: own read-only endpoint

JetEngine exposes options-page fields only through core `GET /wp/v2/settings`,
which requires `manage_options` (401 without auth). The plugin
`wordpress/plugins/headless-integration` adds:

`GET /wp-json/headless/v1/site-settings` — public, read-only, allow-listed
fields only, sanitized in PHP. Contract and install steps:
`wordpress/plugins/headless-integration/readme.md`.

- The plugin reads values with `jet_engine()->listings->data->get_option('site-settings::<field>')`
  (JetEngine author's documented method), falling back to the default array
  storage `get_option('site-settings')`.
- Astro side: `wpSiteSettingsSchema` (checks `schema_version: 1`),
  `mappers/site-settings.ts`, `WordPressContentProvider.getSiteSettings()`.
  An invalid or missing response **fails the build** (settings are needed on
  every page).
- Not managed in WordPress yet (empty lists): addresses, opening hours, legal links.
- Status: **installed, active and verified** on the development site
  (2026-12-04). Real response saved as `tests/fixtures/wordpress/site-settings.json`;
  `site-settings.contract.json` (hand-written) covers fields not filled yet.
  `npm run test:integration` passes against the live site.
- Install note: package with `npm run package:plugin`. A first upload zipped
  with Windows `Compress-Archive` failed ("Plugin file does not exist") because
  of backslash paths; an inactive broken copy
  (`headless-integration-<random>/`) may remain in the plugin list and can be deleted.

### Still to do in WordPress

- Enter the remaining projects and services, and fill in Webbplatsinställningar.
- Delete the sample page and post.

## Boundary

All WordPress-specific code lives in:

- `src/lib/wordpress/client.ts` — REST client (implemented, tested with mocks):
  `/wp-json` URL building (subdirectory installs supported), configurable timeout
  (default 10 s), `X-WP-Total`/`X-WP-TotalPages` pagination, `per_page=100`,
  typed `WordPressRequestError` with status and URL.
- `src/lib/wordpress/endpoints.ts` — WordPress **core** routes only.
- `src/lib/wordpress/schemas.ts` — Zod schemas for the raw responses (verified
  fields only).
- `src/lib/wordpress/mappers/` — `shared.ts` (entity decoding, repeaters,
  switchers, embedded terms/media), `project.ts`, `service.ts`.
- `src/content/providers/wordpress.provider.ts` — `getProjects`, `getProject`,
  `getServices`, `getSiteSettings`, `getPages`, `getPage`, `getHomepage`,
  `getNavigation` implemented (one request per resource per build, cached);
  `getPosts`/`getPost` throw `ContentSourceError`.

Pipeline per entry: raw schema → mapper → `validateProject`/`validateService`.
Entries that fail are skipped with a `[wordpress]` build warning (same policy
as invalid page sections); HTTP and network errors fail the build.

Tests: `tests/unit/wordpress-mappers.test.ts` and
`tests/unit/wordpress-provider.test.ts` run against the saved fixtures.
`npm run test:integration` with `WORDPRESS_URL` set reads the live API and
fails on any validation warning.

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

## Plugin 1.1.0 (verified 2026-12-04)

- `GET /wp-json/headless/v1/site-settings` → `schema_version: 2`, adds
  `front_page_id` (0 when no static front page).
- `GET /wp-json/headless/v1/navigation` → `{ schema_version: 1, primary, footer }`,
  menu items `{ id, label, type, object, object_id, object_slug, url, new_tab, children }`.
- Real responses: `tests/fixtures/wordpress/{site-settings,navigation,pages}.json`.
- Not linted locally (no PHP available); verified by activating it on the
  development site and reading both endpoints.
