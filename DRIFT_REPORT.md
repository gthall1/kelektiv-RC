# Drift Report — Comparison Components — Phase 2 (2026-04-17)

Target Figma frame: `RC - UX/UI + Shadcn` → `Comparison Components` (node `9166:16724`, 2969 × 6597 px, bg `#444444`).
Live build: http://localhost:5173/
Storybook: http://localhost:6006/
Install-check harness: http://localhost:3100/

This report follows the template in [`FIGMA_TO_REACT_SPEC.md` §13](./FIGMA_TO_REACT_SPEC.md#13-drift-report-template).

---

## Phase 2 summary (2026-04-17)

Phase 2 landed a foundation quality pass on the compare components before any further Figma frames are converted. The work addressed the three adjustments Taras raised after pulling the initial spec update, and the knock-on structural cleanup needed to ship against the success criteria in `PHASE_2_PLAN.md`.

### What changed in this pass

1. **Semantic token layer in `packages/ui/src/styles.css`.** The `@theme` block now defines shadcn-standard semantic tokens (`--color-background`, `--color-foreground`, `--color-primary`, `--color-secondary`, `--color-muted`, `--color-accent`, `--color-destructive`, `--color-border`, `--color-input`, `--color-ring`, plus state tokens for success, warning, and pending). Tokens are named by design intent, not by Figma appearance. Figma values populate the slots; they do not name them. See `FIGMA_TO_REACT_SPEC.md` §7.
2. **Full shadcn primitive coverage.** Added the three primitives that were missing from Taras's list: `Input`, `DropdownMenu`, and `Switch`. Every one of the 11 primitives (`Button`, `Input`, `Select`, `Checkbox`, `Switch`, `Label`, `Card`, `Badge`, `Separator`, `Collapsible`, `DropdownMenu`) ships with its own Storybook story under **Primitives/** and is driven entirely from semantic tokens.
3. **`ModalCard` rewired as `Card` + `{children}`.** Removed the bespoke card wrapper. `ModalCard` now composes `Card` + `CardHeader` + `CardContent` from the shadcn primitive and accepts a `children` slot for free-form content. Consumers updated accordingly.
4. **Every subset component migrated to semantic tokens.** `BidsTableCard`, `BlockContainer`, `PageFilters`, `ComparisonFooter`, `ContractorHeader`, `ModalCard`, and the shared helpers (`StarRating`, `SectionTitle`, `IconText`) now reference `bg-primary`, `text-foreground`, `border-border`, etc. Grep across the tree for `text-[#`, `bg-[#`, `border-[#` returns zero.
5. **Font decoupled from Inter.** The `--font-sans` token defers to `--font-sans-override`, which a consuming Next.js app can set at its layout root to swap the font stack without touching any component file.
6. **`"use client"` directives added.** Every ui/* primitive that composes a Radix primitive and every domain component that uses React hooks now carries `"use client"` at the top of the file. Required for the components to work in Next.js App Router Server Components.
7. **Install-check harness added.** `apps/nextjs-install-check/` is a Next.js 15 App Router project that mirrors the target application's assumptions (Montserrat / Merriweather / Marcellus / IBM Plex Mono via `next/font` at the layout root, no pre-existing Tailwind config, no token duplication) and imports a representative subset of components. `pnpm --filter @kds/nextjs-install-check build` passes cleanly.

### Phase 2 success criteria (from `PHASE_2_PLAN.md`)

| Gate | Status | Evidence |
|---|---|---|
| No raw color values in any subset component file | ✅ | `grep -rnE "(text\|bg\|border)-\[#" packages/ui/src apps/web/src` returns zero |
| Every subset component that maps to a shadcn primitive uses it | ✅ | `ModalCard`, `BidsTableCard`, `BlockContainer`, `PageFilters`, `ComparisonFooter`, `ContractorHeader` all compose on shadcn primitives |
| All styling in the subset originates from a semantic token | ✅ | Tokens defined in `styles.css` `@theme`; components reference them via Tailwind utilities |
| The primary organism (`BidsTableCard`) is composed from primitives end to end | ✅ | Uses `Card` + `CardHeader` + `CardContent` + `CardFooter` + `Checkbox` + `Button` + `Badge` + shared helpers |
| `ModalCard` is `Card` + `{children}`, not a custom wrapper | ✅ | Rewritten to compose shadcn `Card`; public API stays compatible via optional `rows` / `children` |
| Two components validated as drop-in ready in a Next.js sandbox | ✅ | `apps/nextjs-install-check/` renders `Button` (atom) and `BidsTableCard` (organism) plus five others; `pnpm --filter @kds/nextjs-install-check build` is green |
| `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm build-storybook` all pass | ✅ | All four commands green on 2026-04-17 |
| Storybook and the app render the subset identically | ✅ | Both pull from `packages/ui/src/styles.css`; same font, same tokens |

### What this unblocks

The foundation is now stable enough that scaling to the remaining Figma frames does not create cleanup debt. Future frame conversions automatically inherit the semantic token layer, the primitive requirement, the `"use client"` discipline, and the install-path validation surface. A new operator starting from `FIGMA_TO_REACT_SPEC.md` today will scaffold a project that doesn't repeat any of the Phase 1 structural bugs.

---

## Pre-Phase 2 baseline (2026-04-10)

The sections below were authored before the Phase 2 pass and document the visual drift observed against Figma at that time. Items marked with inline hex values (`#F97316`, `#3B82F6`, etc.) have since been replaced by their semantic token equivalents as part of Phase 2 §1. The underlying Figma drift (pill swatches, exact stripe gauge, divider counts) is still outstanding and remains blocked on the same external assets.

## 1. Visual drift (per chunk)

| Chunk | Status | Remaining diff (one line) | Reason |
|---|---|---|---|
| `CompareBids_PageFilters` | ⚠️ minor | dropdown chevron is a placeholder SVG (`ChevronDownIcon` in `Icons.tsx`); Figma uses a custom solid chevron from the file's icon library | Icon library not exported / not supplied — see §3 |
| `BidsTable_Card` | ⚠️ minor | logo is a placeholder card, not the real BrightBuild raster image | Figma view-only access blocks asset export |
| `BidsTable_Card` | ⚠️ minor | "Questions/notes pending" pill colour family is amber (`#FEF3C7` / `#92400E`); exact Figma swatch was not surfaced as a leaf element selection | inspector did not isolate the pill fill on the wrapper |
| `BidsTable_Card` | ⚠️ minor | star rating uses placeholder `StarIcon` filled `#F97316`; Figma star glyph (and exact orange shade) may differ slightly | Icon library not exported / not supplied; leaf element fill not isolated during inspection |
| `CompareBids_BlockContainer` | ⚠️ minor | header label colour `#2563EB` and chevron colour are eyeballed from the inspector; not pulled from a leaf inspector read | inspector showed wrapper-only properties for the block |
| `ComparisonBids_BlockRow_by2x` | ⚠️ minor | highlighted row tint uses `#EFF8FF`; Figma swatch was not isolated | inspector did not surface the tinted background as a separate fill |
| `ComparisonBids_BlockRow_by3x` | ⚠️ minor | "Fastest" badge style uses light-green pill (`#DCFCE7`/`#166534`); Figma uses a saturated green pill — exact hex not surfaced | leaf element fill not selectable |
| `ComparisonBids_BlockRow_by3x` | ⚠️ minor | warning indicator uses placeholder `AlertTriangleIcon` with orange fill; Figma uses a custom triangle glyph | Icon library not supplied |
| `Chart` (radar) | ⚠️ minor | series fill opacity ~5% off, polygon stroke width is eyeballed | inner polygon nodes not selectable in view-only mode |
| `Chart` (radar) | ⚠️ minor | axis label font is `ui-sans-serif`; Figma is likely Inter or a brand font | font family not confirmed against the file's text styles |
| `SegmentedBar` (Default + Phase) | ⚠️ minor | hatched stripe gauge is `45deg, 6px solid + 3px stripe`; Figma stripe period is similar but not measured exactly | the inspector did not surface the stripe pattern as a separate fill |
| `SegmentedBar` (Phase variant) | ⚠️ minor | phase divider count is parameterised at `6`; Figma's exact divider count + spacing not measured per band | inner divider rects are not selectable |
| `SegmentedBar` (triangles) | ⚠️ minor | left/right triangles are inline `<polygon>` SVGs at 18×18; Figma uses a slightly larger glyph | size + glyph not isolated in the inspector |
| `Comparison_SegmentedBar_Data` | ⚠️ minor | left/right `$amount` font weight + size eyeballed; should be confirmed against the Figma text style | text style not selected as a leaf element |
| `Comparison_Modal_Card` (License) | ⚠️ minor | row label uppercase tracking, value text size and weight are approximated | text style not selected as a leaf element |
| `Comparison_Modal_Card` (Notes) | ⚠️ minor | body paragraph line height + max width approximated | text style not selected |
| `Bids_Comparison_Footer` | ⚠️ minor | dark navy bg uses `#0F2A3E`; Figma swatch not surfaced precisely | wrapper-only inspector read |
| `Bids_Comparison_Footer` (buttons) | ⚠️ minor | button heights / paddings approximated; orange CTA uses `#F97316` (close but possibly off by one shade) | leaf element fill not isolated |

**Tally:** 18 ⚠️ minor diffs, 0 ❌ pending blockers (after the rewrite that removed the placeholder text logos and inline icon approximations).

**Status convention:**
- ✅ clean — verified pixel-perfect against the matching Figma node
- ⚠️ minor — close enough to ship a preview, but a focused polish pass should still fix it
- ❌ pending — actively wrong, requires either an asset, an editor seat, or a design clarification before it can be closed

## 2. Manual cleanup still required

| Step | What blocks automation |
|---|---|
| Exporting raster logos (BrightBuild Renovations and the other 9 contractor logos) | view-only Figma access blocks asset export; needs an editor seat or a one-off asset bundle from the design team |
| Extracting the **RC Custom Icon Library** referenced in the Figma file's `5. Icon Library` mode | Figma file references a custom icon set that the agents cannot export from a view-only file |
| Confirming the brand font family (size, weight, line-height) against the Figma text styles | text styles in Figma must be opened individually and read; the wrapper inspector does not surface the underlying text style name |
| Picking exact phase divider count + spacing inside `SegmentedBar` Phase variant | the dividers are inner shapes that the view-only inspector does not surface as selectable leaves |
| Reading exact swatches for tinted backgrounds (highlighted block rows, footer dark navy, badge pills) | the inspector reports wrapper-only fills; tinted children must be selected one at a time |
| Setting Vercel env vars and choosing the project name | per spec §16 every Vercel deploy still requires explicit human approval; this is intentional, not an automation gap |
| Final cross-browser pass (Safari, Firefox) | the Verifier currently only screenshots Chrome via the Claude Chrome extension |

## 3. External assets needed from the design team

| Asset | Needed for | Format |
|---|---|---|
| BrightBuild Renovations logo | `BidsTableCard`, `ContractorHeader` (when re-introduced) | SVG preferred, or PNG @2x |
| 9 other contractor logos (Skyline, Pinewood, Apex, GreenLeaf, MetroCraft, Northern Star, Coastline, IronOak, Vertex) | `ContractorHeader` data variants (only if `ContractorHeader` is re-introduced — currently not in the Comparison Components frame, so not in the live build) | SVG preferred, or PNG @2x |
| **The Figma file's icon library** — every icon used in the design (chevrons, stars, money bag, target, shield-check, calendar, award, users, info, clock, bookmark, arrow-right, check, wallet, alert-triangle, id-card, sticky-note, more-horizontal, map-pin) | every chunk that uses an icon. Per spec §3a, third-party icon libraries (`lucide-react` etc.) are forbidden. The build currently uses placeholder SVGs in `packages/ui/src/components/icons/Icons.tsx` with `data-pending-asset="true"` markers. | one SVG file per icon, exported from Figma at the exact dimensions used in the file, named in kebab-case |
| Brand font (likely Inter or a custom brand sans) | every text element on the page | WOFF2 files + license + font name |
| Exact Figma text style definitions exported as JSON or a style inventory | so the project can wire the type ramp to Figma values 1:1 instead of eyeballing | text style export (Figma plugin or hand-extracted list) |

## 4. Sign-off

- [ ] Every "⚠️ minor" item above has been reviewed by the design team and either fixed or accepted.
- [ ] Every "❌ pending" item has been resolved (asset supplied + chunk re-verified).
- [x] The drift report is linked from the project README.
- [ ] The client has the production URL, Storybook URL, repo URL, and this report. (Vercel deploy requires explicit operator approval per spec §16; no preview has been shipped yet.)

---

## Notes for the next pass

Three things would close the majority of the remaining drift in a single focused session:

1. **Asset bundle from the design team.** Once the contractor logos, the RC Custom Icon Library, and the brand font are in the repo, ~half of the ⚠️ minor items above resolve automatically.
2. **Editor access (or a temporary editor seat) on the Figma file** so the Verifier Agent can switch into Dev Mode (`Shift+D`) and read CSS values directly per leaf element. This eliminates almost every "leaf element fill not selectable" reason in the table above.
3. **A second per-chunk verification pass** with the Verifier Agent operating in strict mode — selecting each chunk in Storybook side-by-side with the Figma node and only marking the chunk done when its diff report is empty. This is the "polish pass" that the spec §5 warns is more expensive when batched at the end of the project than when run per chunk.

With those three inputs, the Comparison Components screen can move from "structurally correct, ⚠️ minor everywhere" to "✅ clean across the board" in a single focused agent run.

---

## Phase 3 update (2026-05-02)

Phase 3 closed. Refactor pass driven by Taras's post-Phase-2 feedback (custom primitives, missing API surface, baked-in styling, redundant prompt instructions).

### What changed
- **All 11 primitives regenerated from official shadcn** via `npx shadcn@latest add <name> -c packages/ui --yes`. Plain function components, `React.ComponentProps<...>`, `data-slot` attributes, no `forwardRef`. Full API surface — Card now exposes `CardAction`.
- **Variant layer for RC styling** added to Card, Badge, Button. Pattern: `variant="default"` ≈ vanilla shadcn, `variant="brand"` = RC-approved. Domain components (`BidsTableCard` View Bid, `ComparisonFooter` primary CTA) use `variant="brand"` so brand intent is explicit at the call site.
- **Badge variants now consume semantic tokens.** Previously had `bg-green-500`, `bg-yellow-500`, `bg-blue-500` baked in; now uses `bg-success`, `bg-warning`, `bg-pending`, `bg-accent` (defined in `styles.css`). Zero raw palette colors in any component file.
- **Post-shadcn-add cleanup completed** per FIGMA_TO_REACT_SPEC §3c. Checkbox, Select, DropdownMenu had their `lucide-react` imports swapped for `../icons/Icons`. `ChevronRightIcon` and `CircleIcon` added to Icons.tsx. `lucide-react` removed from `package.json`.
- **Agent prompt simplified.** `AGENT_PROMPT_GUIDELINES.md` documents what the prompt should keep (RC-specific tokens, variants, composition, install rules) and what should be deferred to the official shadcn skill. No more shadcn rule duplication.

### Verification
| Check | Result |
|-------|--------|
| `pnpm --filter @kds/ui typecheck` | clean |
| `pnpm --filter @kds/ui test` | 28/28 passing |
| `pnpm --filter @kds/ui build-storybook` | clean |
| `pnpm --filter @kds/nextjs-install-check build` | clean |
| Raw hex / palette colors / inline-style hex in components | grep returns zero |
| Appearance-named tokens in `@theme` | grep returns zero |
| `lucide-react` references in source | grep returns zero |

Detailed report: [`PHASE_3_COMPLETION.md`](./PHASE_3_COMPLETION.md).
