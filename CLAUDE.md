# CLAUDE.md — Sales Performance (Ext JS 8.1 · Modern toolkit)

> This file is loaded by Claude Code at the start of every session.
> It is the project's contract: what we build, how we build it, and what we never do.
> Keep it short, specific and true. If a rule here is wrong, fix the rule — don't work around it.

## 1. Project in one paragraph

**Sales Performance** is a single-page Ext JS 8.1 app (Modern toolkit only) that lets sales leaders
explore a large dataset of deals: revenue, targets, quota attainment, growth and monthly trend per rep,
region and product. Desktop users get a data-heavy **grid**; phone users get touch-first **DataView
cards and lists**. All data is generated locally (no backend) so the demo is fast and deterministic.

## 2. Stack & commands

| What | Value |
|---|---|
| Framework | Ext JS **8.1**, **Modern toolkit only** — installed from npm (`@sencha/ext-*`) |
| Tooling | **Sencha open tooling**: app generated with **ext-gen 8**, npm-based (no global Sencha Cmd) |
| SDK source | `node_modules/@sencha/ext-core/src`, `node_modules/@sencha/ext-modern/src`, `node_modules/@sencha/ext-modern-theme-neptune` (+ `-theme-base`) |
| Namespace | `SalesPerf` |
| Theme | **`theme-fluent2`** (app.json) — local theme package in `packages/local/theme-fluent2`, extends `theme-neptune`, Fluent 2 design system basics |
| Profiles | `Desktop` and `Phone` (`Ext.app.Profile`) in one Modern build |
| Dev server | `npm start` → http://localhost:1962 (live reload) |
| Prod build | `npm run build` |
| Extra Ext JS packages | `npm install @sencha/ext-<pkg>` **and** add `"<pkg>"` to `requires` in `app.json` (e.g. `exporter`) |

- The real script names and port live in `package.json` — read it before running anything.
- After every change: the `npm start` terminal rebuilt with **no errors** and the browser console is clean.
- Changed `app.json` or installed a package? Restart `npm start`.
- Phone profile check: Chrome DevTools device toolbar (iPhone 14) + reload.

## 3. Architecture (MVVM, one class per file)

`<src>` = the source folder ext-gen generated (see `classpath` in `app.json`). Follow the generator's layout;
inside `<src>` we use:

```
<src>/
  Application.js            # profiles: ['Desktop', 'Phone']
  profile/Desktop.js        # isActive: !Ext.platformTags.phone
  profile/Phone.js          # isActive:  Ext.platformTags.phone
  model/Deal.js             # fields + calculated fields
  store/Deals.js            # storeId: 'deals'
  data/Generator.js         # singleton, seeded PRNG, generate(count)
  util/Format.js            # singleton: money, percent, delta helpers
  view/
    main/                   # shared shell: Main, MainController, MainModel
    desktop/                # grid views for desktop profile
    phone/                  # dataview / list views for phone profile
  view/**/<View>.scss       # per-view styles next to each view (tokens only)
packages/local/theme-fluent2/   # THE theme (Sencha theme package, extends theme-neptune)
  sass/etc/all.scss         # --sp-* design tokens (CSS custom properties), light + dark
  sass/var/Component.scss   # Neptune Sass variables (compile time, mirror the light tokens)
  sass/src/                 # Fluent 2 component styles, one file per Ext class (Button, grid/Grid…)
app/shared/sass/, app/desktop/sass/   # app-level overrides only (normally empty)
```

- Component look (buttons, toolbar, grid, fields, tabs, menus, masks) belongs in the theme package,
  never in a view's `.scss`. View styles only lay out the app's own pieces, using tokens.

- Every view = `View.js` + `ViewController.js` (+ `ViewModel.js` when it binds data).
- Class names mirror paths: `<src>/view/desktop/SalesGrid.js` → `SalesPerf.view.desktop.SalesGrid`.
- xtypes are kebab-case and prefixed: `salesperf-sales-grid`, `salesperf-deal-card`.
- Controllers alias `controller.salesperf-<name>`; view models alias `viewmodel.salesperf-<name>`.

## 4. Data model (single source of truth)

`SalesPerf.model.Deal`

| Field | Type | Notes |
|---|---|---|
| `id` | int | |
| `rep` | string | Sales rep full name |
| `region` | string | `NA`, `LATAM`, `EMEA`, `APAC` |
| `country` | string | |
| `product` | string | `Analytics Pro`, `Data Grid`, `Chart Suite`, `Scheduler Pro`, `Dashboard UI` |
| `stage` | string | `Prospect`, `Qualified`, `Proposal`, `Negotiation`, `Won`, `Lost` |
| `closeDate` | date | within the current year |
| `revenue` | number | USD |
| `target` | number | USD |
| `attainment` | number | **calculated**: `revenue / target` (0..n) |
| `growth` | number | YoY, e.g. `0.125` = +12.5% |
| `trend` | auto | array of 12 monthly revenue points (sparkline) |
| `probability` | number | 0..1 |

Data comes **only** from `SalesPerf.data.Generator.generate(count)` (seeded → same data every run).
Default dataset: **50,000** deals. The "big data" view uses **100,000+**.

## 5. Design system — Fluent 2 (`theme-fluent2`)

All tokens are CSS custom properties defined in the theme package (`packages/local/theme-fluent2/sass/etc/all.scss`). **Never hard-code colors in JS or inline styles.**
Palette: **Microsoft Teams** tones — Teams indigo brand, soft amber accent, Teams green/red status, Fluent neutrals.
Besides the table below the theme defines Fluent neutrals (`--sp-surface-hover/-pressed/-subtle`, `--sp-stroke-strong/-subtle/-accessible`, `--sp-text-disabled`), `--sp-brand-subtle/-selected`, `--sp-accent-text`, the type ramp (`--sp-font-*` + `--sp-line-*`), `--sp-control-height` (32px) and focus-ring tokens.

| Token | Light | Dark |
|---|---|---|
| `--sp-brand` (Teams indigo, primary) | `#5B5FC7` | `#7F85F5` |
| `--sp-brand-hover` | `#4F52B2` | `#9299F7` |
| `--sp-brand-background` (fills under `--sp-on-brand`: primary buttons, avatars, progress, checked boxes) | `#5B5FC7` | `#4F52B2` |
| `--sp-brand-selected` (selected rows/toggles) | `#E8EBFA` | `#333466` |
| `--sp-accent` (soft amber, secondary) | `#F2C661` | `#F2C661` |
| `--sp-accent-text` (accent as text) | `#8A5A00` | `#F2C661` |
| `--sp-on-accent` | `#3D2E00` | `#3D2E00` |
| `--sp-bg` | `#F5F5F5` | `#1F1F1F` |
| `--sp-surface` | `#FFFFFF` | `#292929` |
| `--sp-stroke` | `#E0E0E0` | `#3D3D3D` |
| `--sp-text` | `#242424` | `#FFFFFF` |
| `--sp-text-2` | `#616161` | `#D6D6D6` |
| `--sp-success` / `--sp-danger` / `--sp-warning` | `#237B4B` / `#C4314B` / `#C4510A` | `#92C353` / `#E37D80` / `#F4A27B` |

Fluent 2 rules we follow:
- Corner radius: **4px** controls, **8px** cards/panels, **12px** dialogs & phone cards.
- Elevation (shadow) instead of borders for floating surfaces: `--sp-shadow-2`, `--sp-shadow-4`, `--sp-shadow-8`, `--sp-shadow-16`.
- Buttons: sentence case, semibold, 32px. Default = surface + neutral stroke; `ui: 'action'` = Primary (brand); `ui: 'accent'` = amber; icon-only = Subtle.
- Inputs: neutral stroke with an accessible bottom stroke that turns brand on focus. Keyboard focus = Fluent double ring.
- 4px spacing grid. Touch targets ≥ 44px (phone).
- Grid = Fluent 2 Table: 44px rows, header Body 1 Strong on the surface with no vertical separators, light row dividers, neutral hover, `--sp-brand-selected` selection, 16px checkboxes, chevron expanders.
- Font stack (Fluent web): `"Segoe UI", "Segoe UI Web (West European)", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif`. Numbers use `font-variant-numeric: tabular-nums`.
- Type ramp only — Caption 2 10/14, Caption 1 12/16, Body 1 14/20, Subtitle 2 16/22, Subtitle 1 20/28, Title 3 24/32; weights 400 and 600 only. No uppercase labels, no letter-spacing. Use the `--sp-font-*` tokens, never raw px.
- Never put `--sp-on-brand` content on `--sp-brand`: use `--sp-brand-background` (dark `--sp-brand` is a text/indicator colour, white on it fails AA).
- Amber is an **accent**: highlights, badges, focus of attention. Never as a large background; as text use `--sp-accent-text`.
- Positive deltas = success color with ▲, negative = danger with ▼. Never rely on color alone.

**Dark mode**: toggled from the main toolbar; sets a `sp-dark` class on `<body>` and the `--sp-*` tokens switch.
Every theme and view style reads tokens, so nothing else is needed (no Material runtime theming).
Persist the choice in `localStorage` (`salesperf.theme`) and respect `prefers-color-scheme` on first load.

## 6. Grid conventions (desktop)

- Use the **Modern** grid: `Ext.grid.Grid` (`xtype: 'grid'`). Locked columns: `Ext.grid.locked.Grid` (`xtype: 'lockedgrid'`).
- Prefer declarative configs: `columns`, `cell`, `plugins: { ... }` object syntax, `selectable`, `itemConfig`.
- Renderers and handlers are **controller methods referenced by name** (`renderer: 'renderMoney'`).
- Format numbers through `SalesPerf.util.Format` — one place for currency/percent.
- Widgets in cells (`widgetcell` + `sparklineline`, `progress`) are allowed only on visible, bounded columns; keep renderers cheap (no DOM queries, no layouts).
- Big data: keep the grid **infinite** (default) and avoid `variableHeights` unless needed. Never render all rows.
- Every grid has: empty text, loading mask for async work, keyboard navigation working, sensible column widths with `flex` on the main text column.

## 7. Phone conventions

- Phone views live in `view/phone/` and never reuse desktop grid classes.
- **Bounded, rich lists** (leaderboard, top deals) → `Ext.dataview.Component` (`xtype: 'componentdataview'`) with `itemConfig` pointing to a small card component.
- **Long lists** (all deals) → `Ext.dataview.List` with `infinite: true`, `itemTpl`, grouping, `listswiper` / `pullrefresh` plugins.
- One primary action per card. Thumb-reachable bottom toolbar. No horizontal scrolling.

## 8. ✅ DO

- **Plan first** for anything touching more than 2 files; show the plan before editing.
- **Verify every config/class you use** against the SDK in `node_modules/@sencha/` (`ext-modern/src`, `ext-core/src`, `ext-<package>/src`) or docs.sencha.com/extjs/8.1. If it doesn't exist in 8.1 Modern, don't use it.
- Add every used class to `requires` (plugins, cells, widgets, sparklines, exporter).
- Need an Ext JS package (exporter, pivot…)? `npm install @sencha/ext-<pkg>` + `app.json` `requires`, then tell me to restart `npm start`.
- Keep changes small and focused on the current step; summarize what changed and how to see it.
- Reuse existing utils, tokens and base classes before creating new ones.
- Use `bind` + ViewModel formulas for derived UI state (KPI totals, filters, dark mode flag).
- Escape user-facing strings (`Ext.htmlEncode`) when a renderer returns HTML.

## 9. ⛔ DON'T

- **No Classic toolkit APIs**: no `Ext.grid.Panel`, `gridpanel`, `Ext.grid.feature.*`, `bufferedRenderer`, `Ext.panel.Panel` classic configs.
- No `Ext.getCmp`, no global `Ext.ComponentQuery` from views — use `reference` / `lookup()` / `lookupReference()`.
- No jQuery, React, Lodash or any non-`@sencha` npm dependency without asking.
- No inline `style:` with colors, no hex values in JS. Colors come from tokens.
- Never edit `node_modules/`, `build/`, `generatedFiles/` or anything the build writes. Never run `npm audit fix` or upgrade `@sencha/*` versions.
- Don't install a global Sencha Cmd or call `sencha` directly — everything goes through npm scripts.
- Don't invent configs, xtypes or plugin aliases. Don't silence errors with `try/catch`.
- Don't commit, push, or change git history — the presenter does that.
- Don't add a backend, auth, routing libraries or tests frameworks unless asked.

## 10. Definition of done (every step)

1. The `npm start` build finished without errors (and `npm run build` passes before a release).
2. No errors or warnings in the browser console.
3. Works in **light and dark** mode.
4. Desktop profile and Phone profile both still load.
5. Short summary: files changed + what to click to see it.
