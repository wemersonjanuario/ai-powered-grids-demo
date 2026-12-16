# Sales Performance — AI-powered grids demo (Ext JS 8.1 Modern)

A single-page **Ext JS 8.1** app (Modern toolkit) built live with an AI coding assistant for the
*AI-powered grids* webinar. Sales leaders explore a large, locally generated dataset of deals:
revenue, targets, quota attainment, growth and monthly trend per rep, region and product.

- **Desktop** gets a data-heavy grid.
- **Phone** gets touch-first cards and lists.

There is no backend: all data is generated in the browser from a seeded random generator, so every run
shows the same numbers.

## Features

**Desktop**
- KPI header (total revenue, average attainment, deals won, average growth) that follows filters and the dataset size
- Grid with column filters, grouping (region / product / stage), docked and per-group summaries
- Row editing (double-click), row expander with a detail panel and a larger trend sparkline
- Progress bars for quota attainment, ▲/▼ growth, sparklines for the 12-month trend
- Excel / CSV export
- Dataset switcher: 50K / 100K / 250K rows, with generation and render timings
- Pivot by region × product (`@sencha/ext-pivot`): revenue sums with totals, follows the search filter

**Phone**
- Bottom tabs: **Leaderboard** (top 20 reps as cards, tap for a detail sheet) and **Deals**
- Deals: infinite list grouped by stage, search, pull to refresh, "Mark as Won" (swipe, or tap a deal)

**Both**
- Light / dark mode toggle, saved in `localStorage` and following the OS setting on first load
- Custom Sencha theme package **`theme-fluent2`** (extends Neptune): Fluent 2 tokens, type ramp, radius, elevation, buttons, inputs, a Fluent 2 table-style grid and tabs, in Microsoft Teams tones (indigo brand, soft amber accent)

## Prerequisites

- **Node.js 18 or newer** (developed with Node 24) and npm.
- **Access to Sencha's npm registry.** Ext JS is a commercial framework. The `@sencha/*` packages
  come from `npm.sencha.com` and need a Sencha account: a commercial license or a
  [free trial](https://www.sencha.com/products/extjs/evaluate/).
  This repository doesn't include the Ext JS SDK.

Log in to the Sencha registry once, with your Sencha credentials:

```bash
npm login --registry=https://npm.sencha.com/ --scope=@sencha
```

> Trial accounts use a modified username: the `@` in your email is replaced with `..`
> (for example `jane..example.com`). Check the email Sencha sent you for the exact value.

## Getting started

```bash
git clone https://github.com/wemersonjanuario/ai-powered-grids-demo.git
cd ai-powered-grids-demo
npm install
npm start
```

`npm start` runs the webpack dev server with live reload at **http://localhost:1962**.
The first build takes a minute (Sencha Cmd and the Sass compiler run inside the webpack plugin).

### See the phone version

The app picks the **Phone** profile on phones, and the **Desktop** profile everywhere else.
To try the phone version on a computer:

1. Open Chrome DevTools.
2. Turn on the device toolbar and pick an iPhone (for example iPhone 14).
3. Reload the page.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Dev server with live reload on port 1962 |
| `npm run build` | Production build into `build/production/SalesPerf` |
| `npm run build:testing` | Unminified "testing" build |
| `npm run clean` | Deletes `build/` |

`npm run build` starts by deleting `build/`, which the dev server also uses. If `npm start` behaves
oddly after a production build, restart it.

## Project structure

```
app/
  desktop/src/
    Application.js        # profiles: Desktop, Phone; creates the global 'deals' store
    profile/              # Desktop.js, Phone.js (pick the main view)
    view/desktop/         # SalesGrid, KPI header, row body, widgets
    view/phone/           # tabs, Leaderboard + RepCard, Deals list
  shared/
    src/model/Deal.js     # fields + calculated attainment
    src/store/Deals.js    # storeId 'deals' (50,000 deals by default)
    src/data/             # seeded Generator + generator proxy
    src/util/             # Format (money / percent / delta), Theme, Deals helpers
    src/view/main/        # shared shell: title bar + dark mode toggle
    overrides/            # framework override (see below)
    sass/                 # app-level theme overrides (normally empty)
packages/local/theme-fluent2/   # the theme package (extends theme-neptune)
  sass/etc/all.scss       # --sp-* design tokens, light and dark
  sass/var/               # Neptune variables (compile time)
  sass/src/               # Fluent 2 component styles, one file per Ext class
CLAUDE.md                 # the rules the AI assistant followed while building this app
```

`CLAUDE.md` is part of the demo: it's the contract the AI assistant read at the start of
every session. It covers the stack, architecture, data model, design tokens, grid and phone
conventions, and the do / don't list.

## Notes

- **Large datasets.** At 250K rows, grouping hit a stack overflow in the framework's
  `Ext.util.Collection.onCollectionRefresh`. `app/shared/overrides/util/Collection.js` fixes it.
  Re-check it when upgrading Ext JS.
- **Exporter warning.** The build prints a warning that `exporter.sencha.com` will be
  deprecated. It's the old-browser fallback of the exporter package; modern browsers save the
  files locally.
