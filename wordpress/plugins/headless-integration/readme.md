# Headless Integration (WordPress plugin)

Read-only REST endpoints for the Astro frontend and automatic publishing via
GitHub Actions (`publish.php`, see `docs/deployment.md`). Requires JetEngine.

## Endpoint

`GET /wp-json/headless/v1/site-settings` — public, no authentication.

Returns only these allow-listed fields from the JetEngine options page
`site-settings` (Webbplatsinställningar):

```json
{
  "schema_version": 3,
  "company_name": "string",
  "tagline": "string",
  "availability": "string",
  "contact_email": "string",
  "contact_phone": "string",
  "seo_title_template": "string (should contain %s)",
  "seo_default_description": "string",
  "seo_default_image": { "url": "string", "alt": "string", "width": 0, "height": 0 },
  "global_cta": { "label": "string", "url": "string" },
  "structured_data_type": "Organization | Person",
  "social_links": [{ "platform": "linkedin", "url": "https://…" }],
  "front_page_id": 0
}
```

Version history: 2 added `front_page_id`, 3 added `availability`
(plugin 1.3.0; option field `availability` on the options page).

Empty text fields are `""`; `seo_default_image` and `global_cta` are `null`
when not set. All values are sanitized in PHP; the Astro side validates again.

## Install

1. Build the zip: `npm run package:plugin` → `wordpress/build/headless-integration.zip`.
   Don't zip the folder with Windows' "Send to → Compressed folder" or
   `Compress-Archive`: they can write `\` path separators, which WordPress on
   Linux extracts as literal file names ("Plugin file does not exist").
2. wp-admin → Plugins → Add New → Upload Plugin → choose the zip → Install →
   Activate. When updating, delete the old copy first (or choose "Replace
   current with uploaded").
3. Check: open `https://<cms>/wp-json/headless/v1/site-settings` — it should
   return JSON.

Alternative: copy the folder to `wp-content/plugins/` via SFTP and activate it.

## Rules

- Never add credentials, private data or unapproved fields to a public endpoint.
- Bump `SITE_SETTINGS_SCHEMA_VERSION` when the response shape changes and
  update the Astro schema in `src/lib/wordpress/schemas.ts`.
