# Design system

Theme: **"Förslag 1"** from the owner's design handoff (2026-12): paper
background, ink text, one accent blue (`--brand-primary` #2541D4), a yellow
marker (#FFD84D) for buttons on dark or blue backgrounds, and Familjen Grotesk
(self-hosted via `@fontsource/familjen-grotesk`, weights 400–700, imported in
`BaseLayout.astro`). The handoff HTML files are a visual reference only; all
copy comes from the content source.

Design rules from the handoff: sentence case, no upper-case labels, no arrows in
button text, focus outline `3px solid` accent, touch targets ≥ 44px, works at
375px width.

## Layers

1. `src/styles/tokens.css` — raw design tokens as CSS custom properties
   (`--brand-*`, `--surface-*`, `--text-*`, `--typeface-*`, `--shape-*`,
   `--elevation-*`, `--layout-*`, `--duration-*`). The only place brand values live.
2. `src/styles/global.css` — imports Tailwind, maps tokens to Tailwind theme
   variables with `@theme inline`, sets base element styles, `.prose-content`
   for CMS HTML, and a `prefers-reduced-motion` override.
3. Components — use the mapped utilities only.

Token names deliberately differ from Tailwind's theme namespaces (for example
`--typeface-body` → `--font-body`) to avoid circular variable references.

## Utilities available from tokens

| Purpose | Utilities |
|---|---|
| Brand colors | `bg-primary`, `hover:bg-primary-hover`, `text-on-primary`, `text-on-primary-muted`, `bg-secondary`, `text-on-secondary`, `bg-marker`, `text-marker`, `text-on-marker` |
| Surfaces | `bg-background` (paper), `bg-surface` (white), `bg-surface-muted`, `bg-surface-inverse` (ink), `bg-surface-inverse-raised`, `bg-photo` |
| Text | `text-foreground`, `text-secondary-text`, `text-muted`, `text-inverse`, `text-inverse-muted`, `text-inverse-subtle`, `text-inverse-link` |
| Lines / states | `border-border`, `border-border-control`, `border-border-inverse`, `border-border-inverse-subtle`, `bg-success` |
| Type scale | `text-display` (H1), `text-heading-xl`, `text-callout` (contact panel), `text-heading` (section H2), `text-title-lg`, `text-title`, `text-lead`, `text-body-lg`, `text-body`, `text-meta` — each sets size, line height and letter spacing |
| Typography | `font-body`, `font-heading` |
| Shape / depth | `rounded-sm/md/control/lg/feature`, `shadow-sm/md` |
| Layout | `max-w-site` (1200px incl. padding), `max-w-narrow`, `py-section` |

Section spacing: sections on the paper background mark themselves with
`data-surface="paper"`; two paper sections in a row share one gap (rule in
`global.css`). White and dark bands keep their own padding.

Breakpoints are Tailwind's defaults (`sm` 40rem, `md` 48rem, `lg` 64rem, `xl` 80rem).

## Re-theming for a client

Override the custom properties in `tokens.css` (colors, typefaces, radii,
spacing). If custom fonts are needed, self-host them in `public/fonts/` with
`font-display: swap` and preload only the primary weight.

Check contrast (WCAG 2.2 AA: 4.5:1 for body text, 3:1 for large text and UI
components) for every foreground/background pair you change.

## Components

| Component | Purpose |
|---|---|
| `ui/Container` | Horizontal padding + `site` / `narrow` max width |
| `ui/SectionWrapper` | Section spacing, tone (`default` paper, `raised` white, `inverse` ink), `aria-labelledby` |
| `ui/Button` | Link styled as button: `primary` (filled), `secondary` (text link), `ink` (header); `inverse` turns them into the yellow marker / light link on dark or blue |
| `ui/ContentImage` | CMS images through `astro:assets` (downloaded at build time); local images as plain `<img>` |
| `ui/Card`, `ui/Badge`, `ui/Breadcrumb` | Surfaces, small labels, breadcrumb trail with `aria-current` |
| `layout/Header` | Logo, name and primary nav; wraps on narrow screens (no menu button). The global CTA from site settings is not shown in the header; it is the fallback for contact links |
| `layout/Footer` | Dark footer: name, tagline, footer + legal links, copyright line |
| `services/ServiceRows` | Services as rows (name + technologies, lead + description) |
| `projects/CaseRow`, `projects/ProjectCard` | Project as case row (with a folded corner in the project's `accent` color, `--case-*` tokens; optional 16:10 thumbnail of the cover when `showImageInList`) / card |
| `projects/ZoomableImage`, `projects/CaseLightbox` | Case images: a link to a large build-optimized version (works without JavaScript) that opens in a native `<dialog>` lightbox with alt text and caption. The case page shows the cover (featured image, else first gallery image) and the rest of the gallery under "Bilder" |
| Header logo | Only "JB" (company name as screen-reader text) in the Nabla color font (OFL 1.1), subset to J and B (`public/fonts/nabla-jb.woff2`, utility `font-logo`). Shown when no logo image is set in site settings |
| Favicons | `public/favicon.svg` (JB from Nabla's SVG glyph table, colors kept), `favicon.ico` (16/32/48 PNG) and `apple-touch-icon.png` (180, paper background), rendered with sharp |

Section variants used by the design: hero `split` / `index` / `centered`,
features `facts` / `split` / `columns` / `steps`, `offers` `panels` /
`detailed`, `project-grid` `rows` (with category filter on the full list),
`cta` `emphasis` (blue contact panel, id `kontakt`).

Further primitives (Input, Select, Tabs, Modal, …) are added when a feature
needs them.

## Motion

All motion lives in `src/styles/global.css` (section "Motion") and uses the
tokens `--duration-fast/base/slow` and `--ease-out`. Rules: only `opacity`,
`transform`, `clip-path` and small sizes are animated; everything is wrapped
in `prefers-reduced-motion: no-preference` (plus the global reduce override),
and content is always visible without support.

| Effect | Where | How |
|---|---|---|
| Hero entrance | `HeroSection` (`.enter`, `.enter-no-fade`, `.enter-reveal`) | Staggered rise (`--enter-step` × 70 ms); the H1 only moves, so LCP is not delayed; the photo is revealed with `clip-path` |
| Availability pulse | `.status-dot` | Ring pulses three times after load |
| Case corner peel | `.case-row` + `.case-fold` | Corner grows 32 → 44 px with a deeper shadow on hover/focus |
| Title underline | `.draw-underline` | Underline drawn left to right on row hover/focus |
| Text link marker | `.marker-link` (secondary `Button`, links in CMS HTML) | Blue underline at rest; on hover/focus a yellow marker sweeps in behind the dark text (yellow text on paper would fail contrast) |
| Page transition | `@view-transition` + `view-transition-name: case-<slug>` | The case title morphs into the case page heading (Chrome, Edge, Safari 18+) |
| Case filter | `ProjectGridSection` script | `document.startViewTransition` moves rows; instant without support or with reduced motion |
| Scroll reveals | `.reveal`, `.step-rule` | CSS scroll-driven animations (`animation-timeline: view()`), no JavaScript |
| Logo depth | `.font-logo` | Nabla `EDPT` axis 100 → 200 on hover (variable subset, `public/fonts/nabla-jb.woff2`) |
| Button press / focus | `.press`, `:focus-visible` | 1 px press; focus outline glides out |

## Accessibility baseline

- Skip link to `#main`; landmarks (`header`, `nav` with labels, `main`, `footer`).
- Visible `:focus-visible` outline in `--focus-ring`.
- Minimum 44px touch targets on buttons (`min-h-11`).
- The case filter is a small script that only shows its buttons when JavaScript runs (`aria-pressed`, live status); without it all cases are listed.
- Motion respects `prefers-reduced-motion`.
