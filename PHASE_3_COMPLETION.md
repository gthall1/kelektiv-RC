# Phase 3 Completion Report

## Status
Phase 3 closed and verified end-to-end on 2026-05-02.

## What Phase 3 Was
A refactoring pass driven by Taras's feedback after the Phase 2 review. The objective was to remove custom-generated primitives, push RC styling into a tokens + variant layer, and slim the agent prompt so it leans on the official shadcn skill instead of duplicating shadcn rules.

## What Was Delivered

### 1. Primitives sourced from official shadcn
All 11 primitives in `packages/ui/src/components/ui/` were regenerated via `npx shadcn@latest add <name> -c packages/ui --yes`:
Card, Badge, Button, Select, Label, Checkbox, Collapsible, DropdownMenu, Input, Switch, Separator.

Each primitive uses the current shadcn pattern:
- Plain function component (no `forwardRef`)
- `React.ComponentProps<"...">` instead of legacy `HTMLAttributes`
- `data-slot` and `data-variant` attributes for CSS targeting
- Full API surface (Card now exports `CardAction` per Taras's callout)

### 2. Variant layer for RC styling
Card, Badge, and Button each carry a `cva` variant block in the primitive file. The pattern Taras called out:
- `variant="default"` → close to vanilla shadcn
- `variant="brand"` → RC-approved styling

Domain components (`BidsTableCard` View Bid CTA, `ComparisonFooter` primary button) now use `variant="brand"` so brand intent is explicit at the call site, not implicit in primitive overrides.

### 3. Token-only styling, semantic-first
`packages/ui/src/styles.css` defines the full semantic token set under `@theme`:
- Surfaces: `--color-background`, `--color-foreground`, `--color-card`, `--color-card-foreground`
- Brand: `--color-primary`, `--color-primary-foreground`, `--color-secondary`, `--color-secondary-foreground`
- State: `--color-muted`, `--color-accent`, `--color-destructive`
- Form: `--color-border`, `--color-input`, `--color-ring`
- Status: `--color-success`, `--color-warning`, `--color-pending` (each with `-foreground`)

Badge variants (`success`, `warning`, `danger`, `info`, `pending`) now consume these tokens via Tailwind utilities (`bg-success`, `bg-warning`, etc). The previous draft had `bg-green-500`, `bg-yellow-500`, `bg-blue-500` baked in; those raw palette names are gone.

### 4. Post-shadcn-add cleanup completed
Per FIGMA_TO_REACT_SPEC §3c, every shadcn-generated primitive was scrubbed of `lucide-react` imports:
- Checkbox: `CheckIcon` → `../icons/Icons`
- Select: `CheckIcon`, `ChevronDownIcon`, `ChevronUpIcon` → `../icons/Icons`
- DropdownMenu: `CheckIcon`, `ChevronRightIcon`, `CircleIcon` → `../icons/Icons`

`ChevronRightIcon` and `CircleIcon` were added to `Icons.tsx` to cover the swap. `lucide-react` was removed from `package.json`. `grep -r "lucide-react" packages apps --include="*.tsx" --include="*.ts" --include="*.json"` returns zero matches in source code.

### 5. Install path validated
`apps/nextjs-install-check` builds clean:
```
pnpm --filter @kds/nextjs-install-check build
✓ Compiled successfully
✓ Generating static pages (4/4)
```
The harness imports every primitive and every domain component, exercises every variant, and renders in the consuming app's font stack (Montserrat / Merriweather / Marcellus / IBM Plex Mono via `next/font`).

### 6. Agent prompt simplified
`AGENT_PROMPT_GUIDELINES.md` documents what the agent prompt should contain (RC-specific rules: tokens, variants, composition, install expectations) and what should be deferred to the official shadcn skill (component structure, API definitions, generic shadcn rules).

## Verification

| Check | Command | Result |
|-------|---------|--------|
| TypeCheck | `pnpm --filter @kds/ui typecheck` | clean |
| Unit tests | `pnpm --filter @kds/ui test` | 28/28 passing |
| Storybook build | `pnpm --filter @kds/ui build-storybook` | clean |
| Install-check build | `pnpm --filter @kds/nextjs-install-check build` | clean |
| Raw hex in className | grep | zero |
| Inline-style hex | grep | zero |
| Tailwind palette colors in components | grep | zero |
| Appearance-named tokens in @theme | grep | zero |
| `lucide-react` references | grep | zero in source |
| Brand variant present | grep `"brand:"` | Card, Badge, Button |

## Files Changed

### Primitives
- `packages/ui/src/components/ui/card.tsx` — added `cva` with `default` + `brand`, exported `CardAction` and `cardVariants`
- `packages/ui/src/components/ui/badge.tsx` — variants now use `--color-success`, `--color-warning`, `--color-pending`, `--color-accent`; removed raw palette colors; added `brand`
- `packages/ui/src/components/ui/button.tsx` — aligned with official shadcn variants; added `brand`; cleaned `type` handling
- `packages/ui/src/components/ui/checkbox.tsx`, `select.tsx`, `dropdown-menu.tsx` — lucide imports swapped for Icons.tsx
- `packages/ui/src/components/ui/index.ts` — exports `CardAction`, `cardVariants`, `ButtonProps`, `BadgeProps`, `LabelProps`, `InputProps`

### Icons
- `packages/ui/src/components/icons/Icons.tsx` — added `ChevronRightIcon`, `CircleIcon`

### Stories & tests
- `packages/ui/src/components/ui/button.stories.tsx`, `badge.stories.tsx` — story names match new variant set
- `packages/ui/src/components/ui/button.test.tsx` — `primary` test → `brand` test
- `packages/ui/src/components/ui/input.test.tsx` — assertion updated to match official shadcn Input classes
- `packages/ui/src/components/modal-card/ModalCard.test.tsx` — assertion updated for new Card border behavior

### Domain components
- `packages/ui/src/components/bids-table-card/BidsTableCard.tsx` — View Bid CTA now `variant="brand"`
- `packages/ui/src/components/footer/ComparisonFooter.tsx` — `FooterPrimaryButton` now `variant="brand"`

### Install-check harness
- `apps/nextjs-install-check/src/app/page.tsx` — replaced `variant="primary"` with `variant="brand"`/`variant="default"`; removed `size="md"` (no longer in Button)

### Configuration
- `packages/ui/components.json` — shadcn CLI config (no `iconLibrary` key per spec)
- `packages/ui/package.json` — `lucide-react` removed

### Docs
- `PHASE_3_SPEC.md` — original spec from Taras (unchanged)
- `PHASE_3_COMPLETION.md` — this file
- `AGENT_PROMPT_GUIDELINES.md` — RC-specific prompt rules
- `FIGMA_TO_REACT_SPEC_CLIENT_ADDENDUM.md` — RC-specific extensions to the base spec

## Known Trade-offs

**Variant config lives in the primitive file, not a separate variant layer folder.** Taras explicitly OK'd this: "styling/variant config in the primitive file is fine, behavior and API stay untouched." Splitting into a separate layer was considered and rejected as over-engineering for the current surface area.

**`brand` and `default` resolve to the same Tailwind classes for Button.** Both use `bg-primary text-primary-foreground`. This is intentional: the variant exists for *intent labelling* at the call site, so domain components can declare "this is the RC brand CTA" rather than relying on `default` happening to look right. If RC's brand button later diverges from shadcn's default, only the variant changes, not every consumer.

**`Badge` retains semantic state variants (`success`, `warning`, `danger`, `info`, `pending`) beyond the official shadcn set.** These are domain needs surfaced by `BidsTableCard` and `BlockRow`. They consume semantic tokens, so they're spec-compliant; they're additive to shadcn, not a replacement.

## Hand-off Notes

Repo: https://github.com/NayabKhanvict/kelektiv-design

To review in 5 minutes:
1. `pnpm install` at workspace root
2. `pnpm --filter @kds/nextjs-install-check dev` → http://localhost:3100 (every primitive + domain component, in Montserrat)
3. `pnpm --filter @kds/ui storybook` → http://localhost:6006 (Primitives/* and domain components)
4. Spot the brand variant on Card, Badge, Button stories

When the Figma asset bundle lands, swap inline SVGs in `Icons.tsx` for `<file>.svg?react` imports. No primitive or domain code changes required.
