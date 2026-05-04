# PHASE 3 SPEC: Primitive Layer Correction + Agent Simplification

## Objective

Refactor the system so that:

1. All primitives are sourced directly from official shadcn.
2. No custom-generated primitives exist.
3. RC styling is applied via tokens + variants only (not baked into primitives).
4. Agent prompt/context is reduced to only RC-specific rules.

Components generated or written are fully compatible with shadcn, easy to maintain, and drop cleanly into the client app without divergence.

## Current Issues to Resolve

Explicitly called out by Taras and must be corrected:

- Primitives (`Card`, `Badge`, etc.) are custom-generated instead of installed.
- Primitives are missing API surface (e.g. `CardAction`).
- Primitives use outdated patterns (`forwardRef`).
- Styling is baked into primitives instead of layered.
- Prompt/spec contains redundant shadcn instructions.

## Target Architecture (must match exactly)

```
official shadcn primitives (unmodified)
            ↓
token layer (semantic CSS vars)
            ↓
variant layer (RC-specific styling)
            ↓
product components (BidsTableCard, etc.)
```

## Implementation Tasks

### 1. Replace all custom primitives with official shadcn

Required: remove any custom implementations of `Card`, `Badge`, `Button`, `Select`, `Label`, `Checkbox`, `Collapsible`, `DropdownMenu`, etc.

Install using shadcn CLI:

```
npx shadcn-ui@latest add card button select checkbox label dropdown-menu collapsible
```

Rules:
- Do NOT modify core structure of installed components.
- Do NOT remove or omit parts of the API.
- Must match current shadcn + React 19 patterns.
- No custom `forwardRef` wrappers.

### 2. Introduce variant layer for RC styling

Goal: separate branding from primitives.

Example (`Card`):

```tsx
<Card variant="default" />
<Card variant="brand" />
```

Implementation:
- Use `class-variance-authority` (cva) or equivalent.
- Extend primitives via variants, NOT inline classes.

```ts
const cardVariants = cva(
  "rounded-lg border bg-card text-card-foreground",
  {
    variants: {
      variant: {
        default: "",
        brand: "bg-primary text-primary-foreground border-none",
      },
    },
    defaultVariants: { variant: "default" },
  }
);
```

Rules:
- `default` = close to vanilla shadcn.
- `brand` = RC-approved styling.
- NO raw values in variants.
- ONLY semantic tokens.

### 3. Remove styling from primitive base

Primitives should NOT contain:
- Product-level spacing
- Layout decisions
- Contextual styling
- Overrides specific to RC screens

Allowed:
- Minimal structural styles (shadcn defaults)
- Semantic token references only

### 4. Migrate existing components to variant usage

Example:

```tsx
// Before
<Card className="bg-primary text-white p-6">

// After
<Card variant="brand" className="p-6">
```

Required:
- Update all domain components: `BidsTableCard`, `ModalCard`, `PageFilters`, etc.
- Remove direct styling from usage where a variant applies.

### 5. Validate primitive completeness

For each primitive:
- Confirm full API surface exists (e.g. `CardHeader`, `CardContent`, `CardFooter`, `CardAction`).
- Confirm compatibility with React 19 + Radix patterns.
- Confirm no deprecated patterns.

### 6. Maintain token system (unchanged conceptually)

Keep semantic tokens (`--background`, `--foreground`, `--primary`, `--card`, etc.).

Primitives + variants must reference `bg-primary`, `text-foreground`, etc.

### 7. Simplify agent prompt / spec

Remove from prompt:
- Shadcn usage instructions
- Primitive structure explanations
- Component API definitions
- Generic Tailwind/shadcn rules

Keep in prompt (RC-specific rules only):
- Token usage rules
- Variant conventions
- Component boundaries
- "No raw values" rule
- Install expectations

Add:
- Reference to shadcn skill: "use shadcn skill for component structure and API"

### 8. Validate install path again

Update install-check app to ensure:
- Primitives install cleanly
- Variants behave correctly
- No styling conflicts
- Importing primitives individually works
- Importing full components works
- No dependency issues
- No CSS conflicts

## Success Criteria

**Primitives**
- All primitives come from official shadcn.
- No custom-generated primitives remain.
- Full API surface exists.
- No deprecated patterns.

**Styling**
- No product styling inside primitives.
- RC styling only via variants.
- No raw hex values anywhere.

**Components**
- All components use primitives correctly.
- Variants applied where needed.
- No redundant styling.

**System**
- Install works in Next.js app cleanly.
- Primitives can be used independently.
- Components remain consistent with the DS.

**Agent**
- Prompt reduced (no shadcn duplication).
- Agent relies on shadcn skill.
- Output remains consistent.

## Out of Scope

- No new Figma work
- No new component creation
- No redesign
- No pipeline experimentation

## Key Principle

- **Primitives** = standard, stable, reusable
- **Variants** = brand + design system
- **Components** = composition

## Failure Modes to Avoid

- Modifying shadcn primitives directly
- Reintroducing custom primitives
- Putting styling back into base layer
- Keeping redundant prompt instructions
- Breaking install path

## Final Note

This is a refactor pass, not a rebuild. Goal is to:

- Align with shadcn as the foundation
- Preserve existing component work
- Reduce long-term maintenance + drift

If executed correctly, Taras should see:
- Familiar shadcn primitives
- Clean variant extension
- No custom divergence
- Predictable install behavior
