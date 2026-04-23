# `@kds/ui` Install Check

A minimal Next.js 15 App Router project that proves a representative subset of `@kds/ui` components drops into a target application **with zero Tailwind or token config mirroring**. This is the harness that executes **Phase 2 §6 (Validate install path)**.

## What this harness verifies

1. **No config mirroring required.** This project has no `tailwind.config.ts`, no token file, no shadcn primitives of its own. The only thing it does is import `@kds/ui/styles.css` from the package. Everything else (semantic tokens, `@theme`, `@source` directive, Radix peer deps, primitive styling) ships inside `@kds/ui`.
2. **Fonts inherit, not hard-code.** The consuming app declares `Montserrat`, `Merriweather`, `Marcellus`, and `IBM Plex Mono` at the layout root via `next/font/google`, exactly like the real target application does. A single CSS variable override (`--font-sans-override` in `src/app/globals.css`) swaps `@kds/ui`'s default Inter fallback for the target app's font stack. No component file inside `@kds/ui` has to change.
3. **No missing peer deps.** Every Radix peer dep any shipped primitive needs is declared inside `@kds/ui`'s `package.json`, so `pnpm install` at the workspace root resolves the dependency tree in one step.
4. **Zero console errors.** Pages load clean, no hydration warnings, no missing module errors, no CSS rules targeting selectors that don't exist.

## What the page renders

- **Atoms:** `Button` (all 7 variants), `Input + Label`, `Checkbox`, `Switch`, `Select`, `DropdownMenu`.
- **Organism:** `BidsTableCard` composed end to end from shadcn primitives and shared helpers.

If all components render with the correct semantic tokens (orange primary, navy secondary, blue accent, pending-yellow badge) and the overall type uses the target app's Montserrat stack (not Inter), the install path is clean.

## Reproducing in the real target app

These are the exact steps the client's team follows against their own application. No variation, no guessing.

1. Install the package: `pnpm add @kds/ui` (or the workspace reference, or a tarball path).
2. Import the stylesheet **once** at the layout root, **before** any app-level CSS:
   ```tsx
   import "@kds/ui/styles.css";
   import "./globals.css";
   ```
3. Declare whatever `next/font` variables the app already uses at the layout root and apply them to `<body className>`. No change required to how they load fonts today.
4. In `globals.css` (or equivalent), override the design system's default font stack with the app's variables:
   ```css
   :root {
     --font-sans-override: var(--font-montserrat), var(--font-merriweather),
       system-ui, sans-serif;
   }
   ```
5. Import components from `@kds/ui` and render them. They pick up the app's font automatically and the semantic tokens resolve to the values defined in `@kds/ui/styles.css`.

That's the whole install path. Five steps, no config mirroring, no primitive regeneration, no hex token editing.

## Running this harness

```bash
pnpm install            # from the monorepo root
pnpm --filter @kds/nextjs-install-check dev
# visit http://localhost:3100
```

If the page renders the whole subset with correct tokens and target-app fonts, Phase 2 §6 passes.
