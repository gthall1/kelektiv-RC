# Kelektiv <> Renovation Central Design System

## Overview

This repo contains the foundations of the working design system + component library for Renovation Central.

Components are generated from Figma using a structured pipeline


A React + Tailwind v4 design system implementing the **Comparison Components** screen from the Figma file `RC - UX/UI + Shadcn` (frame node `9166:16724`), built following the [`FIGMA_TO_REACT_SPEC.md`](./FIGMA_TO_REACT_SPEC.md) workflow.

---

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Start the app (http://localhost:5173)
pnpm dev

# 3. Start Storybook (http://localhost:6006)
pnpm storybook

# 4. Run tests
pnpm test

# 5. Type-check
pnpm typecheck

# 6. Production build
pnpm build

# 7. Build Storybook static site
pnpm build-storybook
```

> **Prerequisites:** Node.js (LTS), pnpm 10.22+

---

## Stack

| Layer | Technology |
|---|---|
| Monorepo | pnpm workspaces (`apps/*`, `packages/*`) |
| Framework | React 19 + TypeScript 5.7 |
| Bundler | Vite 6 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite` + `@theme` tokens) |
| Component dev | Storybook 8 |
| Testing | Vitest + Testing Library + jsdom |
| Utilities | clsx + tailwind-merge (via `cn()` helper) |

---

## Project Structure

```
.
├── apps/
│   └── web/                                  # Vite app — assembled screen
│       └── src/
│           ├── main.tsx                      # React entry
│           ├── app.css                       # Global styles, font import
│           └── screens/
│               └── comparison-components/
│                   └── ComparisonComponentsScreen.tsx
│
├── packages/
│   └── ui/                                   # Design system package (@kds/ui)
│       ├── .storybook/                       # Storybook 8 config
│       │   ├── main.ts
│       │   └── preview.ts
│       └── src/
│           ├── index.ts                      # Public exports
│           ├── styles.css                    # @theme design tokens (1:1 Figma)
│           ├── lib/
│           │   └── cn.ts                     # clsx + tailwind-merge utility
│           ├── test/
│           │   └── setup.ts                  # Vitest setup
│           └── components/
│               ├── segmented-bar/            # SegmentedBar + SegmentedBarData
│               ├── contractor-header/        # ContractorHeader
│               ├── block-container/          # BlockContainer (collapsible)
│               ├── block-row/                # BlockRow2x + BlockRow3x
│               ├── chart/                    # SVG radar chart
│               ├── bids-table-card/          # BidsTableCard
│               ├── page-filters/             # PageFilters (orange filter bar)
│               ├── modal-card/               # ModalCard (license / notes)
│               ├── headers/                  # DesktopHeader + DesktopBinderHeader
│               ├── footer/                   # ComparisonFooter
│               └── icons/                    # Placeholder icon module
│
├── FIGMA_TO_REACT_SPEC.md                    # Build process specification
├── DRIFT_REPORT.md                           # Visual drift inventory
├── tsconfig.base.json                        # Shared TS config
├── pnpm-workspace.yaml                       # Workspace definition
└── package.json                              # Root scripts
```

---

## Components (13)

Every component lives in its own folder under `packages/ui/src/components/` with its implementation, Storybook story, and (where applicable) unit tests.

| # | Component | Story | Test | Description |
|---|---|---|---|---|
| 1 | `SegmentedBar` | Yes | Yes | Bipolar range bar with hatched overflow + colored bands |
| 2 | `SegmentedBarData` | Yes | — | Wraps SegmentedBar with `$amount` labels |
| 3 | `ContractorHeader` | Yes | Yes | White card with 10 data variants via props |
| 4 | `BlockContainer` | Yes | Yes | Collapsible card shell |
| 5 | `BlockRow2x` | Yes | — | 2-contractor comparison row |
| 6 | `BlockRow3x` | Yes | — | 3-column comparison with badge/warning cells |
| 7 | `Chart` | Yes | Yes | SVG radar chart, configurable axes/series |
| 8 | `BidsTableCard` | Yes | — | Header/body/footer composite card |
| 9 | `PageFilters` | Yes | — | Orange filter bar with 5 selects |
| 10 | `ModalCard` | Yes | — | License + Contractor notes variants |
| 11 | `DesktopHeader` | Yes | — | Top app bar |
| 12 | `DesktopBinderHeader` | Yes | — | Renovation project subheader |
| 13 | `ComparisonFooter` | Yes | — | Dark navy sticky footer + button helpers |

---

## Storybook — The Review Surface

Storybook is the canonical place to review every component in isolation **before** it lands in a screen.

```bash
pnpm storybook
# → http://localhost:6006
```

What you get:
- One or more stories per component showing all variants and states.
- A dark comparison-frame background (`#444444`) matching the Figma canvas.
- Centered layout for focused visual comparison against Figma.
- Controls panel for tweaking props interactively.

To build a static Storybook (e.g. for hosting or CI artifacts):

```bash
pnpm build-storybook
# → packages/ui/storybook-static/
```

---

## Running Tests

```bash
# Run all tests once
pnpm test

# Watch mode (packages/ui only)
cd packages/ui && pnpm test:watch
```

Tests use **Vitest + Testing Library** with a jsdom environment. Four test files cover the most logic-heavy components:

| Test file | Tests | What it covers |
|---|---|---|
| `SegmentedBar.test.tsx` | 2 | Renders with correct band widths, handles edge values |
| `ContractorHeader.test.tsx` | 2 | Renders all 10 data fields, handles missing optional props |
| `BlockContainer.test.tsx` | 1 | Renders collapsed/expanded states |
| `Chart.test.tsx` | 1 | Renders SVG with correct number of axes and series |

---

## Design Tokens

Tokens are defined in `packages/ui/src/styles.css` using Tailwind v4's `@theme` block, mapped 1:1 to the Figma file's Tailwind palette mode.

| Hex | Tailwind | Usage |
|---|---|---|
| `#22D3EE` | cyan-400 | Positive band |
| `#0E7490` | cyan-700 | Negative band |
| `#22C55E` | green-500 | Down triangle, Fastest badge |
| `#DC2626` | red-600 | Up triangle |
| `#F97316` | orange-500 | Brand accent, page filters, primary CTA |
| `#6B7280` | gray-500 | Hatched overflow, muted text |
| `#D1D5DB` | gray-300 | Stripes, tick labels, dividers |
| `#1F2937` | gray-800 | Body text, dark CTA |
| `#2563EB` | blue-600 | Links, secondary headings |
| `#444444` | custom | Comparison frame background |

Custom tokens:
- `--color-comparison-frame-bg` — `#444444`
- `--color-comparison-frame-border` — `rgb(255 255 255 / 0.1)`
- `--radius-segmented-bar` — `5px`

---

## Current Status

### Build health

| Check | Status |
|---|---|
| TypeScript | Clean (both packages) |
| Unit tests | 6/6 passing |
| Production build | 25 KB CSS + 240 KB JS (gzip: 4.8 KB / 74 KB) |
| Storybook | All components render |
| Assembled screen | All 13 sections render with non-zero dimensions |

### Components through the full loop

All 13 components are structurally complete with Storybook stories. Four have unit tests. Every component renders in both Storybook (isolation) and the assembled screen (`apps/web`). **Minor visual drift remains on most chunks** — see below.

### Where drift is still happening

Full inventory: [`DRIFT_REPORT.md`](./DRIFT_REPORT.md)

**Summary:** 18 minor drifts, 0 blockers. The drift falls into three categories:

| Category | Count | Example | What fixes it |
|---|---|---|---|
| **Placeholder icons** | 6 | Chevrons, stars, alert triangles use inline SVG placeholders instead of the Figma icon library glyphs | Design team exports the RC Custom Icon Library from Figma |
| **Placeholder logos** | 2 | BrightBuild logo is a text placeholder, not the raster/SVG from Figma | Design team exports contractor logos |
| **Eyeballed values** | 10 | Footer navy bg `#0F2A3E` may be off by a shade; stripe period approximated; font weight/size not confirmed against Figma text styles | Editor-level Figma access (Dev Mode) or a text style export from the design team |

### What cleanup is still manual

| Item | Blocked on |
|---|---|
| Export contractor logos (10 total) | Figma editor seat or asset bundle from design team |
| Export RC Custom Icon Library | Figma editor seat or asset bundle from design team |
| Confirm brand font family + text style ramp | Figma text style export or editor seat |
| Exact phase divider count/spacing in SegmentedBar | Inner Figma nodes not selectable in view-only |
| Exact tinted background swatches (highlighted rows, pills) | Leaf-level Figma selection needed |
| Vercel deployment | Requires explicit operator approval (per spec) |
| Cross-browser pass (Safari, Firefox) | Verifier Agent currently Chrome-only |

### The review surface

**Storybook** (`pnpm storybook` → http://localhost:6006) is the validation surface. Every component has at least one story. Use it to:

1. Visually compare each component against its Figma node side-by-side.
2. Interact with props via the Controls panel.
3. Verify responsive behavior by resizing the Storybook viewport.
4. Catch regressions before components are assembled into screens.

---

## All Available Commands

| Command | What it does |
|---|---|
| `pnpm install` | Install all workspace dependencies |
| `pnpm dev` | Start Vite dev server at http://localhost:5173 |
| `pnpm storybook` | Start Storybook at http://localhost:6006 |
| `pnpm build-storybook` | Build static Storybook to `packages/ui/storybook-static/` |
| `pnpm test` | Run all unit tests (vitest) |
| `pnpm typecheck` | Type-check both packages (tsc --noEmit) |
| `pnpm build` | Production build of all packages |
| `pnpm lint` | Lint all packages |

---

## Related Docs

- [`FIGMA_TO_REACT_SPEC.md`](./FIGMA_TO_REACT_SPEC.md) — The full build process specification (agent roster, chunk workflow, verification loop, deployment policy).
- [`DRIFT_REPORT.md`](./DRIFT_REPORT.md) — Per-chunk visual drift inventory with root causes and what's needed to close each gap.
