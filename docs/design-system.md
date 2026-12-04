# Design system

The current theme is a **neutral placeholder**. No branding decisions have been
made; replace the token values once a visual identity is provided.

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
| Brand colors | `bg-primary`, `hover:bg-primary-hover`, `text-on-primary`, `bg-secondary`, `text-on-secondary`, `text-accent` |
| Surfaces / text | `bg-background`, `bg-surface-muted`, `bg-surface-inverse`, `text-foreground`, `text-muted`, `text-inverse`, `border-border` |
| Typography | `font-body`, `font-heading` |
| Shape / depth | `rounded-sm/md/lg`, `shadow-sm/md` |
| Layout | `max-w-site`, `max-w-narrow`, `py-section` |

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
| `ui/SectionWrapper` | Section spacing, tone (`default`, `muted`, `primary`), `aria-labelledby` |
| `ui/Button` | Link styled as button; `primary` / `secondary`, `inverse` for dark tones; external links get `rel` and a screen-reader note |
| `ui/Card` | Bordered surface; renders as `div`, `article` or `li` |
| `ui/Breadcrumb` | Accessible breadcrumb trail with `aria-current` |
| `layout/Header` | Logo/company name, primary nav; mobile menu via `<details>` |
| `layout/Footer` | Company info, contact, opening hours, footer + legal links |

Further primitives (Input, Select, Tabs, Modal, …) are added when a feature
needs them.

## Accessibility baseline

- Skip link to `#main`; landmarks (`header`, `nav` with labels, `main`, `footer`).
- Visible `:focus-visible` outline in `--focus-ring`.
- Minimum 44px touch targets on buttons (`min-h-11`).
- Interactive disclosures use native `<details>`/`<summary>`.
- Motion respects `prefers-reduced-motion`.
