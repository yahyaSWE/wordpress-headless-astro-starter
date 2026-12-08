# Project configurator (`/konfigurator/`)

A demo of an advanced price configurator. The visitor picks a project type
(Hemsida, App, System), adds features, sets a level per feature, picks a
design level and timeline, and sees the project grow as a 3D model with a live
price range and time estimate. The configuration can be shared as a link and
sent to the owner by e-mail.

**Prices are examples** (`catalog.isDemo`, shown as "Exempelpriser") until the
owner supplies real ones. Edit them in `src/features/configurator/catalog.ts`
and bump `pricingVersion`.

## Structure

```text
src/features/configurator/
  types.ts            Catalog, Configuration, PricingResult
  catalog.ts          Demo catalog: types, features, tiers, design levels, timelines
  engine/rules.ts     Pure rules: requirements, add/remove, tiers, slots around the device
  engine/pricing.ts   Pure pricing in öre with basis-point factors
  share.ts            URL code for a configuration (?k=…), validated on read
  quote.ts            QuoteService interface + mailto implementation
  scene/              Three.js scene (ProjectScene), screen widgets (screens.ts), module cards, token palette
  components/         React island: Configurator, steps, price panel, 3D wrapper
src/pages/konfigurator.astro
tests/unit/configurator.test.ts
```

## Rules

- A feature can `require` others. Adding it adds them; removing a required
  feature also removes everything that depends on it. The UI says so.
- Every feature is shown twice in the 3D view: as a tile with real-looking
  content on the device screen (monitor for Hemsida and System, phone for App)
  and as a module card in one of 10 slots around the device, wired to it.
  New modules take the lowest free slot (nearest the screen). Dragging a
  module to another slot swaps it with the module already there.

## Pricing

- Money is integer öre. Factors are basis points (10 000 = ×1).
- Line = feature base price × tier factor, rounded half up to whole öre.
- Total = (base + lines) × design factor, rounded, × timeline factor, rounded.
- Shown range: total −10 % (down to whole thousands of kronor) to +15 % (up).
- Weeks = (base weeks + feature weeks × tier weeks factor) × design × timeline,
  shown as −10 % to +20 %.
- The result carries `pricingVersion`. It is indicative: a future backend must
  recalculate before any binding quote.

## Sharing and sending

- The address bar always holds the current configuration:
  `?k=<type>.<design>.<timeline>.<id>*<tier><slot>_…` (slot as one digit).
  Links are untrusted input: `decodeConfiguration` drops unknown features,
  re-adds requirements and moves modules off taken slots.
- "Skicka" uses `createMailtoQuoteService`: it opens the visitor's e-mail
  program with the summary and the share link, addressed to
  `siteSettings.contact.email`. Nothing is stored or sent by the site.
- To send without the visitor's mail program, add a server-side
  `QuoteService` (e.g. a WordPress endpoint in the headless-integration plugin
  that validates, recalculates and calls `wp_mail`) behind the same interface.

## 3D

- Three.js (`three`, ~145 kB gzip) is loaded only on this page, lazily after
  hydration, in its own chunk. Colors come from the design tokens at runtime.
- The screen is a canvas texture redrawn on every change; each feature has a
  small widget in `scene/screens.ts` (unknown ids get a generic one). Higher
  tiers draw richer widgets, bigger cards and thicker wires. Clicking a tile on
  the screen or a card selects the feature.
- Without WebGL the page still works: lists, price and sending do not depend
  on the scene. `prefers-reduced-motion` turns off the growing wires, data
  pulses and floating cards.
- The menu link is added in code (`withFeatureLinks` in
  `src/lib/utils/navigation.ts`) while `features.configurator` is on, so it
  shows with any content source; a CMS menu that already links it is kept.
