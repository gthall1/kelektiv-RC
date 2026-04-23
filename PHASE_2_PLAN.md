# Phase 2 Plan: Compare Components Quality Pass

This document covers how we intend to execute Phase 2 on the `kelektiv-design-system` repo, following the scope Taras outlined in the Phase 2 spec.

## Current state

The Comparison Components frame has been fully converted and the intake flow is partially through. The shadcn primitive layer is in place (8 primitives under `packages/ui/src/components/ui/`) and existing domain components have been rewired onto them. Font parity between Storybook and the deployed app is resolved, lucide has been removed, and changesets is installed in no-publish mode.

What remains, and what Phase 2 addresses: inline hex values still appear in component files, two primitives from the baseline set are missing (`Input`, `DropdownMenu`), `ModalCard` is still a custom wrapper instead of a composition over `Card`, and the components have not been proven to drop cleanly into a Next.js app.

## Representative subset

| Tier                 | Components                             | Rationale                                                                         |
| -------------------- | -------------------------------------- | --------------------------------------------------------------------------------- |
| Atoms                | `Button`, `Label`, `Checkbox`, `Input` | Three exist as primitives. `Input` added to complete the baseline.                |
| Molecule             | `PageFilters`                          | Already composes on `Select` + `Label`. Exercises the token migration.            |
| Organism (primary)   | `BidsTableCard`                        | Already composes on `Checkbox` + `Button` + `Badge`. Proves the pattern at scale. |
| Organism (secondary) | `ModalCard`                            | Taras's specific callout: rewrite as `Card` + `{children}`.                       |

Everything outside this subset is untouched in Phase 2.

## Workstreams

### 1. Semantic token layer (semantic-first)

The token layer is defined by design intent, not by Figma appearance. Names describe what a color _is for_ (`--primary`, `--muted`, `--border`), not what it _looks like_ (no `--orange-500`, no `--blue-700`). Figma values populate the semantic slots, not the other way around.

Semantic tokens defined in `packages/ui/src/styles.css` under `@theme`:

| Token                  | Semantic role                                   | Current population |
| ---------------------- | ----------------------------------------------- | ------------------ |
| `--background`         | Default page/surface background                 | `#FFFFFF`          |
| `--foreground`         | Default text on background                      | `#171717`          |
| `--card`               | Card surface background                         | `#FFFFFF`          |
| `--card-foreground`    | Text on card surface                            | `#171717`          |
| `--primary`            | Primary CTA / brand action                      | `#F97316`          |
| `--primary-foreground` | Text on primary surfaces                        | `#FFFFFF`          |
| `--secondary`          | Secondary surface (footer CTAs, neutral fills)  | `#0F2A3E`          |
| `--secondary-foreground` | Text on secondary surfaces                    | `#FFFFFF`          |
| `--muted`              | Low-emphasis surface (row hover, chip bg)       | `#F3F4F6`          |
| `--muted-foreground`   | Low-emphasis text (labels, placeholders)        | `#6B7280`          |
| `--accent`             | Accent / link / focus highlight                 | `#3B82F6`          |
| `--accent-foreground`  | Text on accent surfaces                         | `#FFFFFF`          |
| `--border`             | Default border color                            | `#E5E7EB`          |
| `--input`              | Form field border color                         | `#D1D5DB`          |
| `--ring`               | Focus ring                                      | `#3B82F6`          |
| `--destructive`        | Error / destructive surface                     | `#DC2626`          |
| `--destructive-foreground` | Text on destructive surfaces                | `#FFFFFF`          |

Components consume the semantic Tailwind utility (`bg-primary`, `text-foreground`, `border-border`), never the hex. The "Current population" column exists only to document today's values; it is not the source of truth. If the brand shifts or a consuming app swaps values, nothing in component code needs to change.

### 2. Complete the shadcn primitive layer (full coverage of Taras's list)

The full primitive set Taras called out ships in this pass, even if not all of them are exercised by the representative subset. The point is to prove the system supports each of them cleanly and to make them available under **Primitives/** in Storybook.

| Primitive       | Status before Phase 2 | Phase 2 action |
| --------------- | --------------------- | -------------- |
| `Card`          | Present               | Migrate to semantic tokens. |
| `Label`         | Present               | Migrate to semantic tokens. |
| `Select`        | Present               | Migrate to semantic tokens. |
| `Checkbox`      | Present               | Migrate to semantic tokens. |
| `Collapsible`   | Present               | Migrate to semantic tokens. |
| `Button`        | Present               | Migrate to semantic tokens. |
| `Badge`         | Present               | Migrate to semantic tokens. |
| `Separator`     | Present               | Migrate to semantic tokens. |
| `Input`         | Missing               | Add + story + token-driven. |
| `DropdownMenu`  | Missing               | Add + story + token-driven. |
| `Switch` (Toggle) | Missing             | Add + story + token-driven. |

New primitives are generated via the two-path procedure in `FIGMA_TO_REACT_SPEC.md` §3c with the mandatory post-add lucide cleanup. Existing primitives' `cva` variants are migrated off literal hex onto the semantic tokens from §1.

### 3. Remove hardcoded values

Every subset file audited for `text-[#...]`, `bg-[#...]`, `border-[#...]`, and inline `style={{ color: ... }}`. Each match replaced with the semantic class that resolves to the same visual. Verification is a grep check returning zero matches across the subset.

### 4. Normalize component structure

`ModalCard` rewritten as `Card` + `CardHeader` + `CardContent` + `{children}` slot, no custom wrapper styling. Public API stays compatible with current callers. Other subset components get a prop-interface tightening pass: clean props, no options bags, no internal class-name reaching.

### 5. Environment parity

Mirror the target Next.js app's font variable declarations in Storybook's `preview.ts` so Storybook matches the deployed output. Subset components reference font variables exposed by the app rather than committing to Inter or any single font family.

### 6. Install-path validation (target-app-aware)

A throwaway Next.js sandbox is fine, but the validation only counts if it mirrors the assumptions that hold in the real target app. If an assumption only holds in a vanilla Next.js and not in theirs, the test is worthless. Explicit assumptions to mirror in the sandbox:

1. **Fonts load via Next.js font variables at the layout root.** Their `body` className composes `${montserrat.variable} ${merriweather.variable} ${marcellus.variable} ${ibmPlexMono.variable}`. Our components must not hard-code Inter or any other font family. They must inherit the font from whatever CSS variable the consuming app exposes at the root.
2. **No assumption that the consuming app has our Tailwind config.** The `@kds/ui` package ships its own `styles.css` with `@theme` tokens and `@source` directives. Installing the package into the sandbox must pull in the styles without any config mirroring required.
3. **No assumption that Inter is loaded.** If the sandbox doesn't load Inter and our components silently fall back to Inter via `ui-sans-serif`, that hides a bug. The sandbox runs without Inter to catch it.
4. **No hidden peer deps.** Every Radix peer dep that any shipped primitive needs must be declared in `@kds/ui`'s `package.json` so `pnpm install` in the sandbox resolves everything in one step.

Sandbox procedure:

1. Create a throwaway Next.js 15 project with App Router, Tailwind v4, no pre-existing design system.
2. Mirror the target app's font setup: declare `Montserrat` / `Merriweather` / `Marcellus` / `IBM Plex Mono` via `next/font/google` at the layout root with CSS variable names. Apply them to `body` className.
3. Install `@kds/ui` as a dependency (local file path or tarball).
4. Import `Button` (atom) and `BidsTableCard` (organism) on a page.
5. Validate: styling renders correctly, no missing tokens, no missing peer deps, no console errors, and the components render in the target app's fonts (not Inter) without any additional wiring.
6. Document the exact steps so the client's team can reproduce the install against their actual app on their first try.

If any of the four assumptions fail, the root cause is fixed in `@kds/ui` before Phase 2 is closed.

## Design decisions confirmed from the Figma frame

Four decisions that previously needed clarification have been verified against the Figma source (node `9166:16724`) and the code already converted from it.

1. **ModalCard maps cleanly to shadcn `Card`.** The Figma source uses a header (icon plus title) and a body (either label-value rows or free-form prose), which maps 1:1 to `CardHeader` + `CardContent` with a `{children}` slot. No custom arrangement.
2. **The Figma file uses TailwindCSS mode with literal color names, not semantic names.** Variables resolve to values like `cyan-400` (`#22D3EE`), `orange-500` (`#F97316`), `gray-500` (`#6B7280`), not to `primary` / `muted` / `accent`. We define the shadcn semantic tokens (`--background`, `--foreground`, `--primary`, etc.) in `styles.css` and map them on top of the literal Tailwind values from the Figma file.
3. **Within the compare scope there are no navigation-style dropdown menus, only form selects.** `Select` covers everything in the subset. `DropdownMenu` is still added to the primitive baseline for completeness and for future frames outside compare, but it is not required for the subset work itself.
4. **The cards in the frame share a single base that collapses onto shadcn `Card`.** `BidsTableCard`, `ModalCard`, and `ContractorHeader` all render as `white surface + rounded border + soft shadow`; they differ in padding and content, not in structure. A single `Card` primitive with optional padding and variant props covers all three.

## Success criteria

All must be true before Phase 2 is closed:

- [ ] No raw color values in any subset component file (grep verified).
- [ ] Every subset component that maps to a shadcn primitive uses it.
- [ ] All styling in the subset originates from a semantic token in `styles.css`.
- [ ] The primary organism (`BidsTableCard`) is composed from primitives end to end.
- [ ] `ModalCard` is `Card` + `{children}`, not a custom wrapper.
- [ ] Two components validated as drop-in ready in a Next.js sandbox, with install steps documented.
- [ ] `pnpm typecheck`, `pnpm test`, `pnpm build`, and `pnpm build-storybook` all pass.
- [ ] Storybook and the app render the subset identically.

## Out of scope

- No new Figma frames brought into the codebase.
- No migration of intake, portal, or any flow outside compare.
- No changes to the generation pipeline or LLM prompts.
- No new icon exports (the `Icons.tsx` placeholder stays in place).
- No Vercel deployment changes (per-deploy approval still required per §16).
- No npm publishing (versioning stays on `workspace:*` per §16a).

## Execution sequence

1. Define the semantic tokens in `styles.css`.
2. Migrate existing primitives' `cva` variants onto the tokens.
3. Add `Input` and `DropdownMenu` with post-add lucide cleanup.
4. Rewire `ModalCard` as `Card` + `{children}`.
5. Run the grep audit and replace remaining inline hex with semantic classes.
6. Verify `typecheck`, `test`, `build`, `build-storybook` all pass and Storybook matches the app.
7. Run the Next.js install-path validation and document the steps.
8. Update `DRIFT_REPORT.md` with the Phase 2 summary and hand back for sign-off.

Every step commits green before the next begins.
