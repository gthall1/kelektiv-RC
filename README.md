# Kelektiv Design System

A React + Tailwind v4 design system implementing the **Comparison Components** screen from the Figma file `RC - UX/UI + Shadcn` (frame node `9166:16724`), built following the [`FIGMA_TO_REACT_SPEC.md`](./FIGMA_TO_REACT_SPEC.md) workflow.

Phase 2 has landed: semantic-first token layer, 11 shadcn primitives covering Taras's full list (`Button`, `Input`, `Select`, `Checkbox`, `Switch`, `Label`, `Card`, `Badge`, `Separator`, `Collapsible`, `DropdownMenu`), `ModalCard` rewired as `Card + {children}`, every domain component migrated to semantic tokens, and an `@kds/nextjs-install-check` harness that proves drop-in parity with a Next.js 15 App Router target. See [`PHASE_2_PLAN.md`](./PHASE_2_PLAN.md) and [`DRIFT_REPORT.md`](./DRIFT_REPORT.md) for details.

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

# 8. Run the Next.js install-check harness (Phase 2 §6)
pnpm --filter @kds/nextjs-install-check dev
# → http://localhost:3100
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
| Primitive layer | **shadcn/ui (new-york style) + Radix UI + class-variance-authority** |
| Component dev | Storybook 8 |
| Testing | Vitest + Testing Library + jsdom |
| Utilities | clsx + tailwind-merge (via `cn()` helper) |
| Versioning | Changesets (no-publish mode) |

---

## Project Structure

```
.
├── .changeset/                               # Changesets config (no-publish)
│   └── config.json
├── apps/
│   └── web/                                  # Vite app — assembled screen
│       └── src/
│           ├── main.tsx                      # React entry (loads @kds/ui/styles.css first)
│           ├── app.css                       # App-only screen chrome (background color)
│           └── screens/
│               └── comparison-components/
│                   └── ComparisonComponentsScreen.tsx
│
├── packages/
│   └── ui/                                   # Design system package (@kds/ui)
│       ├── .storybook/                       # Storybook 8 config
│       │   ├── main.ts
│       │   └── preview.ts                    # imports ../src/styles.css (same as app)
│       ├── components.json                   # shadcn CLI config (new-york style)
│       └── src/
│           ├── index.ts                      # Public exports (primitives + domain)
│           ├── styles.css                    # Font + resets + @theme tokens + @source
│           ├── lib/
│           │   └── cn.ts                     # clsx + tailwind-merge utility
│           ├── test/
│           │   └── setup.ts                  # Vitest setup
│           └── components/
│               ├── ui/                       # shadcn/ui primitive layer (§3c)
│               │   ├── button.tsx
│               │   ├── select.tsx
│               │   ├── checkbox.tsx
│               │   ├── collapsible.tsx
│               │   ├── label.tsx
│               │   ├── card.tsx
│               │   ├── badge.tsx
│               │   ├── separator.tsx
│               │   ├── *.stories.tsx         # One story per primitive
│               │   └── index.ts              # Primitive barrel export
│               ├── icons/                    # Single source of truth for every glyph
│               │   └── Icons.tsx             # Placeholder icons (swapped for Figma exports)
│               ├── star-rating/              # Shared 5-star rating (read-only + interactive)
│               ├── icon-text/                # Shared <icon /> <text /> row
│               ├── section-title/            # Shared blue bold heading
│               ├── placeholder-logo/         # Shared pending-asset logo (BrightBuild)
│               ├── segmented-bar/            # SegmentedBar + SegmentedBarData
│               ├── contractor-header/        # ContractorHeader (uses Button + Icons)
│               ├── block-container/          # BlockContainer (uses Collapsible + SectionTitle + StarRating)
│               ├── block-row/                # BlockRow2x + BlockRow3x
│               ├── chart/                    # SVG radar chart
│               ├── bids-table-card/          # BidsTableCard (uses Checkbox + Button + Badge + StarRating + IconText + BrightBuildLogo)
│               ├── page-filters/             # PageFilters (uses Select + Label)
│               ├── modal-card/               # ModalCard (uses SectionTitle)
│               ├── headers/                  # DesktopHeader + DesktopBinderHeader
│               └── footer/                   # ComparisonFooter (uses Button)
│
├── FIGMA_TO_REACT_SPEC.md                    # Build process specification
├── DRIFT_REPORT.md                           # Visual drift inventory
├── tsconfig.base.json                        # Shared TS config
├── pnpm-workspace.yaml                       # Workspace definition
└── package.json                              # Root scripts
```

---

## Primitive Layer — shadcn/ui (§3c)

Every interactive element in the design system is composed on top of a shadcn/ui primitive, generated in the "new-york" style into `packages/ui/src/components/ui/`. This is the base layer the domain components build on. Primitives are styled via tokens (no default shadcn theme colors), which means they match Figma 1:1 while still inheriting Radix accessibility, keyboard navigation, and focus management.

| Primitive | File | Composed by | Built on |
|---|---|---|---|
| `Button` | `ui/button.tsx` | `ComparisonFooter`, `BidsTableCard`, `ContractorHeader` | `@radix-ui/react-slot` + `cva` |
| `Input` | `ui/input.tsx` | Install-check harness + future form components | plain `<input>` + semantic tokens |
| `Select` | `ui/select.tsx` | `PageFilters` | `@radix-ui/react-select` |
| `Checkbox` | `ui/checkbox.tsx` | `BidsTableCard` | `@radix-ui/react-checkbox` |
| `Switch` | `ui/switch.tsx` | Toggle pattern (per Taras's callout) | `@radix-ui/react-switch` |
| `Collapsible` | `ui/collapsible.tsx` | `BlockContainer` | `@radix-ui/react-collapsible` |
| `Label` | `ui/label.tsx` | `PageFilters`, install-check harness | `@radix-ui/react-label` |
| `Card` + `CardHeader` + `CardTitle` + `CardContent` + `CardFooter` | `ui/card.tsx` | `BidsTableCard`, `ModalCard`, `ContractorHeader` | plain `div` composition + semantic tokens |
| `Badge` | `ui/badge.tsx` | `BidsTableCard` (`variant="pending"`), `BlockRow3x` (`variant="success"`) | plain `span` + `cva` |
| `Separator` | `ui/separator.tsx` | reusable divider | `@radix-ui/react-separator` |
| `DropdownMenu` + subparts | `ui/dropdown-menu.tsx` | available for future menus / overflow toolbars | `@radix-ui/react-dropdown-menu` |

Every primitive has its own Storybook entry under **Primitives/** so the base layer is independently reviewable. `components.json` is checked in so `npx shadcn@latest add <name>` works for future additions — note that `iconLibrary` is intentionally **not set**, so any future primitive you generate must have its `lucide-react` imports manually swapped for imports from `packages/ui/src/components/icons/Icons.tsx` before you commit it. See `FIGMA_TO_REACT_SPEC.md` §3c for the exact procedure.

### No third-party icons, anywhere

All icons in the project route through a single module at `packages/ui/src/components/icons/Icons.tsx` — including the icons that shadcn primitives use internally (the chevron inside `Select`, the check inside `Checkbox`). `lucide-react` and every other third-party icon library is forbidden. This keeps the asset swap trivial: when the design team exports the Figma icon library, every icon in every component updates by editing one file.

---

## Semantic Token Layer (Phase 2)

The `@theme` block in [`packages/ui/src/styles.css`](packages/ui/src/styles.css) defines tokens by **design intent**, not Figma appearance. Components reference `bg-primary`, `text-foreground`, `border-border`. They never reference a raw hex.

| Token | Role |
|---|---|
| `--color-background` / `--color-foreground` | Default surface / text |
| `--color-card` / `--color-card-foreground` | Card surface / text |
| `--color-primary` / `--color-primary-foreground` | Brand CTA / text on it |
| `--color-secondary` / `--color-secondary-foreground` | Secondary surface (footer) / text |
| `--color-muted` / `--color-muted-foreground` | Low-emphasis surface / text |
| `--color-accent` / `--color-accent-foreground` / `--color-accent-subtle` | Accent / focus / highlighted row tint |
| `--color-destructive` / `--color-destructive-foreground` | Error / text on error |
| `--color-border` / `--color-input` / `--color-ring` | Default border / form border / focus ring |
| `--color-success`, `--color-warning`, `--color-pending` | State indicators |

The values populating these slots came from the Figma inspector today. A brand repaint, an A/B theme, or a consuming app override changes the value in one place without touching any component code. See `FIGMA_TO_REACT_SPEC.md` §7 for the full strategy.

---

## Install-Check Harness (Phase 2)

[`apps/nextjs-install-check/`](apps/nextjs-install-check/) is a Next.js 15 App Router project that proves the design system drops into a consuming application **with zero config mirroring**. It declares the target app's `next/font` variables (`Montserrat`, `Merriweather`, `Marcellus`, `IBM Plex Mono`) at the layout root, overrides `--font-sans-override` in `globals.css`, and renders a representative subset of components (`Button`, `Input`, `Label`, `Checkbox`, `Switch`, `Select`, `DropdownMenu`, `BidsTableCard`).

```bash
pnpm install
pnpm --filter @kds/nextjs-install-check build   # must pass green
pnpm --filter @kds/nextjs-install-check dev     # → http://localhost:3100
```

If every component renders with correct semantic tokens and the target app's font stack (not Inter), the install path is clean. See `FIGMA_TO_REACT_SPEC.md` §3d for what the harness is contractually required to prove.

---

## Shared Helpers

Four shared helpers live under `packages/ui/src/components/` and consolidate patterns that previously duplicated across multiple domain components:

| Helper | File | Used by | Replaces |
|---|---|---|---|
| `StarRating` | `star-rating/StarRating.tsx` | `BidsTableCard` (read-only), `BlockContainer` → `RateColumn` (interactive) | Two separate inline 5-star implementations |
| `IconText` | `icon-text/IconText.tsx` | `BidsTableCard` (6 info items, location, status, submitted) | ~15 hand-rolled `<div className="flex items-center gap-..."><icon/><span/></div>` instances |
| `SectionTitle` | `section-title/SectionTitle.tsx` | `BlockContainer` (header label), `ModalCard` (card title) | Duplicated `text-xl font-bold tracking-tight text-[#3B82F6]` class string |
| `BrightBuildLogo` | `placeholder-logo/BrightBuildLogo.tsx` | `BidsTableCard` | ~70 lines of inline SVG that had bloated `BidsTableCard.tsx` |

Each helper has its own Storybook entry under **Shared/**. The rule encoded in the spec (§17 B) is "copy-paste once is fine, copy-paste twice means extract." Adding a fifth domain component that renders a star rating or an icon-text row must reuse these helpers, not re-implement them.

**Importing primitives:**

```ts
// From an app or a domain component:
import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kds/ui";

// Or directly from the primitive folder:
import { Button } from "@kds/ui/src/components/ui/button";
```

**Styling rule.** Primitives use hard-coded Figma tokens directly in their `cva` variants (`bg-[#F97316]`, `text-[#171717]`, etc.) so the tokens stay traceable back to the Figma inspector. Domain components compose the primitives via `variant` / `size` props and never override their internal classes.

---

## Components

The library ships two layers that both live under `packages/ui/src/components/`:

1. **8 shadcn/ui primitives** (`ui/*`) — the base layer, generic and composable, listed in the table above.
2. **13 domain components** (the "chunks" of the Figma Comparison Components frame) — the opinionated components the app actually renders.

| # | Component | Story | Test | Built on | Description |
|---|---|---|---|---|---|
| 1 | `SegmentedBar` | Yes | Yes | raw SVG | Bipolar range bar with hatched overflow + colored bands |
| 2 | `SegmentedBarData` | Yes | — | `SegmentedBar` | Wraps SegmentedBar with `$amount` labels |
| 3 | `ContractorHeader` | Yes | Yes | raw Tailwind | White card with 10 data variants via props |
| 4 | `BlockContainer` | Yes | Yes | **`Collapsible` primitive** | Collapsible card shell |
| 5 | `BlockRow2x` | Yes | — | `SegmentedBarData` | 2-contractor comparison row |
| 6 | `BlockRow3x` | Yes | — | raw Tailwind | 3-column comparison with badge/warning cells |
| 7 | `Chart` | Yes | Yes | raw SVG | SVG radar chart, configurable axes/series |
| 8 | `BidsTableCard` | Yes | — | **`Checkbox` + `Button` + `Badge`** | Header/body/footer composite card |
| 9 | `PageFilters` | Yes | — | **`Select` + `Label`** | Orange filter bar with 5 selects |
| 10 | `ModalCard` | Yes | — | raw Tailwind | License + Contractor notes variants |
| 11 | `DesktopHeader` | Yes | — | raw Tailwind | Top app bar |
| 12 | `DesktopBinderHeader` | Yes | — | raw Tailwind | Renovation project subheader |
| 13 | `ComparisonFooter` | Yes | — | **`Button`** | Dark navy sticky footer + button helpers |

Domain components that still use raw Tailwind (rows 1, 3, 6, 7, 10, 11, 12) do so because they are visual shells that don't contain an interactive element a shadcn primitive would cover. When those components gain interactive behavior, they should be rewired through the primitive layer per `FIGMA_TO_REACT_SPEC.md` §3c.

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
| Production build | 23 KB CSS + 332 KB JS (gzip: 5.4 KB / 105 KB) |
| Storybook | All components render (primitives + domain) |
| Assembled screen | All 13 sections render with non-zero dimensions |
| Storybook / Vercel font parity | **Fixed** — both load Inter from `packages/ui/src/styles.css` |
| Primitive layer | **Fixed** — 8 shadcn primitives generated, 4 domain components rewired |
| Versioning | **Fixed** — changesets installed in no-publish mode |

### Recent fixes (addressing the CTO review)

| Issue | Status | Details |
|---|---|---|
| Shadcn primitive layer missing | ✅ Fixed | 8 primitives generated under `packages/ui/src/components/ui/`. `ComparisonFooter` → `Button`, `PageFilters` → `Select` + `Label`, `BidsTableCard` → `Checkbox` + `Button` + `Badge`, `BlockContainer` → `Collapsible`. |
| §3b wording too broad | ✅ Fixed | `FIGMA_TO_REACT_SPEC.md` §3b now scoped to visual assets only. New §3c explicitly allows shadcn/Radix/cva/etc as behavior libraries. |
| Storybook vs Vercel font mismatch | ✅ Fixed | Inter `@import` and global resets moved into `packages/ui/src/styles.css`. Storybook's `preview.ts` already imported that file, so parity is automatic. |
| Tailwind `@source` not scanning ui package | ✅ Fixed | `@source "./components/**/*.{ts,tsx}"` now lives inside `packages/ui/src/styles.css` next to `@import "tailwindcss"`, which is the only place Tailwind v4 honors it. |
| Versioning story unclear | ✅ Fixed | `@changesets/cli` installed at the workspace root, initialized in no-publish mode (`privatePackages.version: true`). Run `pnpm changeset` to record a bump. |

### Where drift is still happening

Full inventory: [`DRIFT_REPORT.md`](./DRIFT_REPORT.md)

**Summary:** the minor drifts listed below are still open. The primitive/font fixes above address structural gaps, not asset-level drift.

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

## Versioning (Changesets, no-publish mode)

The monorepo uses **changesets** to record version bumps and generate a CHANGELOG without publishing anything to npm. Every change that affects a component, token, or public API should ship with a changeset file.

**Record a bump:**

```bash
pnpm changeset
# Prompts for: which packages changed, patch/minor/major, and a one-line summary.
# Writes a markdown file under .changeset/ that gets committed with the PR.
```

**Cut a release:**

```bash
pnpm changeset:version
# Consumes every pending changeset, bumps package.json versions, and writes CHANGELOG.md.
# Then: git tag v<version> && git push --tags
```

Config lives in `.changeset/config.json`. It's set to `access: restricted` and `privatePackages.version: true` so the internal `@kds/ui` package gets versioned without being published. Flip `privatePackages` and add a `publish` target if the team ever wants npm / GitHub Packages — no migration needed.

---

## Font Parity (Storybook = Vercel)

All global styles (font import, resets, `@theme` tokens, Tailwind `@source` directive) live in **one file**: `packages/ui/src/styles.css`. Both consumers import it:

- **The app** (`apps/web`) via `main.tsx`: `import "@kds/ui/styles.css"` before `./app.css`.
- **Storybook** via `.storybook/preview.ts`: `import "../src/styles.css"`.

This means Storybook renders the same Inter font, the same global resets, and the same design tokens as the deployed Vercel app. Previously the font import lived in `apps/web/src/app.css` only, which is why Storybook fell back to system sans and disagreed with the Vercel deploy. That's fixed.

If you need to add a new global style that should apply to both surfaces, add it to `packages/ui/src/styles.css`. Never add global styles to `apps/web/src/app.css` (that file is reserved for app-only screen chrome like the dark comparison-frame background).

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
| `pnpm changeset` | Record a version bump for the next release |
| `pnpm changeset:version` | Apply all pending changesets and update CHANGELOG.md |

---

## Related Docs

- [`FIGMA_TO_REACT_SPEC.md`](./FIGMA_TO_REACT_SPEC.md) — The full build process specification (agent roster, chunk workflow, verification loop, deployment policy).
- [`DRIFT_REPORT.md`](./DRIFT_REPORT.md) — Per-chunk visual drift inventory with root causes and what's needed to close each gap.
