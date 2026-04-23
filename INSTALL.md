# Installing `@kds/ui` into a Next.js App Router application

This guide is for the consuming application's team. Follow these steps to drop the design system into a real Next.js 15 App Router project with minimal cleanup. The working reference implementation of every step below lives in [`apps/nextjs-install-check/`](apps/nextjs-install-check/); if anything in your setup diverges, open that folder and diff against it.

## Prerequisites

- Next.js 15 App Router (the `app/` directory, not `pages/`).
- React 19.
- Tailwind CSS v4 (either `@tailwindcss/vite` or `@tailwindcss/postcss`).
- pnpm / npm / yarn — any of them work.

## Step 1: Install the package

If your app lives in the same monorepo, add `@kds/ui` as a workspace dependency:

```json
{
  "dependencies": {
    "@kds/ui": "workspace:*"
  }
}
```

If your app lives in a separate repo, consume the package via a tarball, a tagged git dependency, or a GitHub Packages install. **npm publishing is intentionally not enabled** (see `FIGMA_TO_REACT_SPEC.md` §16a), so one of these three paths is required until the team opts into npm.

Then run `pnpm install` (or the equivalent).

No additional Radix, `class-variance-authority`, `clsx`, or `tailwind-merge` installs are required. They ship as dependencies of `@kds/ui` and the consuming app's `pnpm install` resolves them in a single pass.

## Step 2: Enable package transpilation in `next.config.mjs`

Add `@kds/ui` to `transpilePackages` so Next.js compiles the TypeScript source:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@kds/ui"],
};

export default nextConfig;
```

## Step 3: Import the design system stylesheet at the layout root

In `src/app/layout.tsx` (or wherever your root layout lives), import `@kds/ui/styles.css` **before** your own `globals.css`:

```tsx
import "@kds/ui/styles.css";
import "./globals.css";
```

Order matters. The ui package's stylesheet declares the semantic tokens and loads Tailwind. Your app's `globals.css` is where you override tokens (see Step 5).

This file contains:

- The `@theme` block with every semantic token (`--color-primary`, `--color-foreground`, etc.) populated with Figma values.
- The `@import "tailwindcss"` directive.
- The `@source` directive that makes Tailwind v4 scan the ui package's component files.
- Global resets (`html, body, #root { ... }`) and the `--font-sans` fallback stack.

You do **not** need to declare any of these yourself.

## Step 4: Keep your existing `next/font` setup at the layout root

Your app already loads fonts via `next/font`. Keep that setup exactly as it is. Apply the font variables to `<body>` as you always have:

```tsx
import { Montserrat, Merriweather, Marcellus, IBM_Plex_Mono } from "next/font/google";

const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat" });
const merriweather = Merriweather({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-merriweather" });
const marcellus = Marcellus({ subsets: ["latin"], weight: ["400"], variable: "--font-marcellus" });
const ibmPlexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-ibm-plex-mono" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${montserrat.variable} ${merriweather.variable} ${marcellus.variable} ${ibmPlexMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
```

## Step 5: Override the font stack in `globals.css`

The ui package's default `--font-sans` falls back to Inter if nothing overrides it. In your app's `globals.css`, set `--font-sans-override` to point at your `next/font` variables:

```css
:root {
  --font-sans-override: var(--font-montserrat), var(--font-merriweather), system-ui, sans-serif;
}
```

That single line swaps every component's font from Inter to your app's stack. You do **not** edit any component file inside `@kds/ui`.

## Step 6: (Optional) Override any semantic token

If your app has a different brand palette than the ui package's defaults, override tokens in `globals.css` the same way:

```css
:root {
  --color-primary: #your-brand-primary;
  --color-primary-foreground: #ffffff;
}
```

Every component that uses `bg-primary`, `text-primary-foreground`, etc. picks up the override automatically. No component code changes.

## Step 7: Use the components

Import from `@kds/ui` and compose. Interactive components (anything that uses Radix, hooks, or event handlers) already have `"use client"` at the top of their source files, so they work seamlessly in Server Components:

```tsx
// src/app/bids/page.tsx — this file can be a Server Component.
import { BidsTableCard, Button, Card, CardContent, CardHeader, CardTitle } from "@kds/ui";

export default function BidsPage() {
  return (
    <main className="p-8">
      <Card>
        <CardHeader>
          <CardTitle>Active bids</CardTitle>
        </CardHeader>
        <CardContent>
          <BidsTableCard
            companyName="BrightBuild Renovations"
            location="San Francisco, CA"
            questionsPending={2}
            rating={4.5}
            status="Complete submission"
            submittedLabel="Submitted 2 days ago"
          />
        </CardContent>
      </Card>
      <Button variant="primary">Review bids</Button>
    </main>
  );
}
```

## Step 8: Verify the install

Run `next build` in the consuming app. Expected result:

- Build compiles cleanly with no `React Hook only works in a Client Component` errors.
- No missing peer dependency warnings for Radix or any other library.
- The rendered page uses your app's font stack (Montserrat et al.), not Inter.
- Every semantic token resolves to the expected color.

If any of these fail, cross-reference against the reference harness at [`apps/nextjs-install-check/`](apps/nextjs-install-check/) which is known to build green.

## What `@kds/ui` exports

### Primitives (shadcn/ui, semantic-token-driven)

`Button`, `Input`, `Label`, `Checkbox`, `Switch`, `Select` (+ subparts), `Card` (+ `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`), `Badge`, `Separator`, `Collapsible` (+ subparts), `DropdownMenu` (+ subparts).

### Shared helpers

`StarRating`, `IconText`, `SectionTitle`, `BrightBuildLogo`.

### Domain components

`BidsTableCard`, `BlockContainer`, `BlockRow2x`, `BlockRow3x`, `Chart`, `ComparisonFooter` (+ `FooterPrimaryButton`, `FooterSecondaryButton`), `ContractorHeader`, `DesktopBinderHeader`, `DesktopHeader`, `ModalCard`, `PageFilters`, `RateAndNotes`, `SegmentedBar`, `SegmentedBarData`.

### Icons

Placeholder icons from `packages/ui/src/components/icons/Icons.tsx`, exported as named components. Swapped to real SVGs when the design team ships the asset bundle.

### The `cn()` utility

`cn` from `@kds/ui` is the `clsx + tailwind-merge` helper — use it to combine conditional class lists in your own components.

## Common failure modes and fixes

| Symptom | Likely cause | Fix |
|---|---|---|
| Build errors with `React Hook only works in a Client Component` | The consuming file imports a ui component and uses it inside a Server Component without itself being a Client Component when passing event handlers. | Either add `"use client"` at the top of the consuming page, or extract the handler-passing code into a separate Client Component. |
| Every component renders in Inter, not in your app's font | Step 5 skipped. | Add the `--font-sans-override` rule to `globals.css`. |
| Every component renders unstyled (no background, no text color) | Step 3 skipped or `@kds/ui/styles.css` imported AFTER `globals.css`. | Import order matters. `@kds/ui/styles.css` first. |
| Tailwind utility classes missing from the bundle | Tailwind v4 is not scanning the ui package source. | This is handled automatically by the `@source` directive inside `@kds/ui/styles.css`. If you're on Tailwind v3, you need to add the ui package paths to `content` in your `tailwind.config.js` manually — but Tailwind v4 is the recommended path. |
| `cannot find module '@kds/ui'` | `transpilePackages` not set in `next.config.mjs`. | See Step 2. |

## Reference harness

The working proof of this install path lives in [`apps/nextjs-install-check/`](apps/nextjs-install-check/). It mirrors the Next.js 15 App Router + `next/font` + Tailwind v4 setup exactly. If your setup fails and this reference builds green, the gap is in your app's config, not in `@kds/ui`.

```bash
pnpm --filter @kds/nextjs-install-check build   # must build green
pnpm --filter @kds/nextjs-install-check dev     # → http://localhost:3100
```
