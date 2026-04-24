# Figma → React: Pixel-Perfect Build Specification

> A team playbook for converting Figma designs into production-ready React component libraries using **Claude Code (terminal)** and the **Claude Chrome extension**.
>
> Agents bridge to Figma through **three complementary tools**, used together: the **Claude Chrome extension** (visual verification, screenshots, side-by-side comparison with the running app), the **Figma MCP server** `figma-developer-mcp` (programmatic node-tree dumps, color-variable export, asset export), and the **Figma REST API** (`https://api.figma.com/v1`, used as the fallback path for asset and node-tree fetches when MCP is unavailable). The default operating mode is **all three together** (mode D in §3a). Operators only fall back to a subset when one of the tools cannot be connected — and when that happens, the agent must **ask the user** before proceeding rather than silently degrade.
>
> This document is intentionally **process-only**. It describes *how* the team should drive the agents, not *what code* to write. The agents own the implementation; you own the workflow, verification, and acceptance.

---

## 1. Purpose & Scope

This spec defines a repeatable workflow any team member can follow to:

1. Take a Figma file (link) as the single source of truth.
2. Drive Claude Code + multiple specialized agents to scaffold a modern React app.
3. Build the UI **screen-by-screen**, and **within each screen, chunk-by-chunk** (header → hero → sections → tables → footer, etc.).
4. Verify every chunk is **pixel-perfect** against Figma using a Chrome-based visual feedback loop.
5. Ship the final, reviewed, tested build to **Vercel**.

The end deliverable for every project built with this spec is:

- A React component library + screens that match Figma 1:1.
- A Storybook for every component.
- Unit + interaction tests.
- A live Vercel deployment URL.

---

## 2. Client Acceptance Criteria

Every project built with this spec must meet **all four** of the following client-facing acceptance criteria before it is considered shippable. These are non-negotiable and override any speed/budget trade-off the operator might be tempted to make.

### 2.1 All compare components running cleanly through the full loop
Every component (or "chunk") in the target Figma frame must have completed the **full** Build → Verify → Review → Test loop described in §6, with the Verifier's diff report empty at the end. "Cleanly" means: no skipped chunks, no `// TODO: polish later` left in the code, no chunks half-built and half-mocked. If a chunk cannot pass the loop, it is the operator's responsibility to either (a) get it to pass, or (b) explicitly call it out in the drift report (§2.3) with a written reason.

### 2.2 The DS spec in a usable state
"Usable" means a brand-new team member can clone the repo, read this spec, and produce a new pixel-perfect screen from a Figma link **without** asking anyone questions about how to operate the agents. Concretely:
- This file must be kept in sync with reality after every project run. If a step described here did not work in practice, this file must be updated, not silently abandoned.
- Every component in the design system must be exported from a single entry point (`@kds/ui`) and discoverable in Storybook.
- The token mapping table (§7) must exist and be current.
- The repo must have working `pnpm install`, `pnpm dev`, `pnpm storybook`, `pnpm test`, `pnpm typecheck`, and `pnpm build` commands at all times.

### 2.3 A clearer answer on where drift is still happening and what cleanup is still manual
Every project run must produce a **Drift Report** at the end (template in §13). The drift report is a short markdown document that lists, for the assembled screen:
- Every place where the React build does **not** match Figma exactly, with a one-line reason.
- Every step of the build that required manual operator intervention rather than agent automation, with a note on what would need to change to remove that manual step.
- Every asset (logo, image, icon set, font file) that the agents could not extract from Figma and needs to be supplied externally.

This report is more important than a "looks good" verbal claim. It is the artifact the client uses to plan the next round of work and budget the polish pass.

### 2.4 A review surface to validate components before they go into the app
The team must always have a single URL where every component can be reviewed in isolation, with all variants and states, before that component is wired into the live screen. In practice this means:
- **Storybook is the review surface.** It must be runnable locally with `pnpm storybook` and must include one story per component, with sub-stories for every visual variant and interactive state.
- New components must appear in Storybook **first**, get reviewed there, and only then be imported into a screen route.
- Storybook stories are themselves part of the chunk's Build step — no chunk is "done" until its story exists.
- A `build-storybook` command must produce a static bundle that can be deployed (Vercel, GitHub Pages, S3) so non-technical reviewers can give feedback without running the dev server.

If any of §2.1–§2.4 is unmet at hand-off, the project is not done. No exceptions.

---

## 3. Required Tooling (One-Time Setup)

Each team member must have the following installed and authenticated **before** starting a project:

| Tool | Purpose |
|---|---|
| **Claude Code (CLI)** | Primary driver. Runs the agents, edits files, runs the dev server. |
| **Claude Chrome extension** | The visual-verification bridge between the agents and the running app. Used to open Figma frames in one tab and `localhost` / Storybook / Vercel previews in another, click and hover for state checks, and **take screenshots** for the side-by-side feedback loop. |
| **Figma MCP server** (`figma-developer-mcp`) | The programmatic bridge to the Figma file. Configured in `~/.claude.json` under `mcpServers.figma`, started automatically by Claude Code, exposes tools like `mcp__figma__*` for batched node-tree dumps, color-variable export, and SVG/PNG asset export. **Required** in mode D (the default). |
| **Figma REST API token** | A read-scope token for `https://api.figma.com/v1`. Used by the agent's `Bash` tool as a fallback for asset and node-tree fetches when the MCP server is unavailable, and for scripted asset export inside CI. **Required** in mode D and mode C. |
| **Google Chrome** (logged into the team's Figma account) | Hosts the Claude Chrome extension. Must be signed into Figma with view access to the project file before the workflow starts. |
| **Figma editor seat** for one operator (strongly recommended) | Lets the operator use Figma's **Dev Mode** (`Shift+D`) to read CSS values directly per leaf element. Combined with the MCP server, this is the fastest possible inspection path. View-only access works but is significantly slower per chunk. |
| **A modern terminal** (iTerm2, Warp, or VS Code terminal) | To run Claude Code. |
| **Node.js (LTS)** | For the dev server, build, and tests. |
| **Git + GitHub access** | Source control. |
| **Vercel account + CLI** | Final deployment target. |
| **The project's brand font** (e.g. Inter) loaded via Google Fonts CDN or self-hosted WOFF2 | Real text styles. Default `ui-sans-serif` will not match Figma. Wire the font in the global CSS **before** building the first chunk so type comparisons work from chunk 1. |

> **Visual assets policy:** This spec **does not** allow generic third-party *visual* libraries (lucide-react, react-icons, heroicons, etc.) because their glyphs do not match Figma. The Figma file's own icon library is the source of truth for every icon, logo, font, color, and text string. See §3b below. This rule applies to **visual content only**. Headless behavior libraries (shadcn/ui, Radix, cva, tailwind-merge, etc.) are explicitly allowed and are in fact the required primitive layer. See §3c below.

> **Version policy:** Always let the agents pick the **latest mutually-compatible stable versions** of React, TypeScript, Vite, shadcn/ui, Tailwind, Storybook, Vitest/Playwright, etc. Do not pin to old versions unless the project explicitly requires it.

> **MCP + Chrome + REST as first-class defaults.** This spec expects the operator to run the Figma MCP server (`figma-developer-mcp`), the Claude Chrome extension, **and** the Figma REST API together — see §3a mode D. Each one does a job the others cannot: MCP gives you batched, scriptable access to the node tree and assets without paying screenshot-tool latency; the Chrome extension is the only path to a true side-by-side visual comparison against the running React build; and the REST API is the resilient fallback when the MCP server is not picked up by the current Claude Code session or when an operator needs to script asset export inside CI. The MCP and REST API are **rate-limited per token** (often <100 calls/hour, with 5+ minute lockouts on 429), so the agent batches one node-tree dump per chunk and caches results to disk rather than calling per leaf. **The full menu of operating modes and the connection check protocol is in §3a below.**

---

## 3a. Operating Modes (default = all three together) + Connection Check Protocol

There are four valid operating modes for this spec. **The default — and strongly preferred — mode is D (all three tools wired in together).** Modes A, B, and C are graceful degradations that the operator falls back to **only** when the §3a connection check finds a tool that cannot be connected. **In every degraded mode, the agent must ask the user before proceeding** — never silently fall back.

### The four modes (Mode D first because it is the default)

| Mode | Tools used | When to use | Pros | Cons |
|---|---|---|---|---|
| **D. Full-stack (DEFAULT)** | Claude Code + Claude Chrome extension + Figma MCP server (`figma-developer-mcp`) + Figma REST API | The default. Use whenever every tool is connected and authenticated. Maximum data fidelity per chunk. | Combines MCP for batched data fetches, REST for resilient asset export, Chrome for visual verification against the running app. The fastest path to a pixel-perfect chunk. | Highest setup cost up front. Most moving parts to keep authenticated. MCP and REST share rate limits per token. |
| **B. MCP + Chrome (no REST)** | Claude Code + Claude Chrome extension + Figma MCP server | Fallback when the REST API token is unavailable but the MCP server is connected. | Bulk node-tree fetch in one call, programmatic SVG/PNG export, color-variable JSON export. Visual verification still works. | No REST fallback if the MCP server crashes mid-run. Tools may need to be loaded via `ToolSearch` before use. |
| **C. REST + Chrome (no MCP)** | Claude Code + Claude Chrome extension + direct `curl` to `https://api.figma.com/v1` | Fallback when the MCP server is not picked up by the current Claude Code session (e.g. needs a restart) but you have a valid REST token. | Same data access as MCP, no MCP server restart needed, scriptable from `Bash` tool. | Strict rate limits (often <100 calls/hour per token, 5+ minute lockouts on 429). Must batch requests per chunk and cache to disk. |
| **A. Chrome-only (last resort)** | Claude Code + Claude Chrome extension | Last-resort fallback when **both** MCP and REST are unavailable (e.g. no network egress to Figma, or no token at all). | Never rate-limited, always reflects the current canvas, works on any session, no token management. | No programmatic node-tree dump, no automated asset export. Every leaf-element read requires a manual click. Per-chunk inspection time is significantly longer. |

> **Default policy: start in mode D (all three tools wired in together).** This is the spec's preferred operating mode because each tool does a job the others cannot, and the resulting workflow is the fastest path to a pixel-perfect chunk. Only fall back to mode B (no REST), mode C (no MCP), or mode A (Chrome only) if a specific tool cannot be connected during the §3a connection check. **In every degraded mode, the agent must ask the user first** — see "the ask user when disconnected rule" below — and must log the missing tool in the drift report so the next operator knows the build was produced under partial tooling.

### Connection check protocol — run BEFORE every project run

The Architect Agent is responsible for running this check at Phase 0 step 0, before any code is written, and reporting the result to the operator. **All four checks below are required for the default mode D.** If any check fails, the agent stops and asks the user.

```
1. Chrome extension check (REQUIRED)
   - Open a Figma URL via mcp__claude-in-chrome__navigate.
   - Confirm the canvas loads (the right-hand inspector shows the file name).
   - If it fails: STOP. Ask the user to launch Chrome and sign into Figma.

2. Figma MCP check (REQUIRED for mode D — the default)
   - Search for tools matching `mcp__figma__*` (or whatever the server's prefix is).
   - If at least one tool is registered: MCP is available.
   - If none are registered:
       a. Read ~/.claude.json under .mcpServers.figma to confirm the server is configured.
       b. If configured but no tools loaded: STOP. Ask the user to restart Claude Code so
          the MCP server can be picked up. Do NOT silently fall back to a degraded mode.
       c. If not configured at all: STOP. Ask the user
          "The Figma MCP server is not configured. Do you want to (a) install
           figma-developer-mcp now and restart Claude Code, (b) proceed in mode C
           (Chrome + REST) for this run, or (c) abort and configure MCP first?"

3. Figma REST API check (REQUIRED for mode D — the default)
   - Run: curl -sw "%{http_code}\n" -H "X-Figma-Token: <token>" https://api.figma.com/v1/me -o /dev/null
   - Expected: 200.
   - If 401/403: token is wrong. STOP. Ask the user for a valid token.
   - If 429: rate-limited. STOP. Ask the user
     "The Figma REST API is rate-limited (HTTP 429). Should I (a) wait 5 minutes
      and retry, (b) proceed in mode B (Chrome + MCP only) for this run,
      or (c) abort and resume after the limit window?"
   - If no token configured at all: STOP. Ask the user
     "No Figma REST API token is configured. Do you want to (a) provide a token now,
      (b) proceed in mode B (Chrome + MCP only) for this run, or (c) abort?"

4. Asset bundle check (informational — does not block mode selection)
   - Per §3b, the design team should hand over an asset zip on day 1.
   - If the zip is present in the repo (apps/web/public/assets/ or packages/ui/src/assets/),
     log "asset bundle present" and proceed.
   - If the zip is missing, log "asset bundle missing — agent will export assets
     via MCP/REST in mode D, or use placeholders in mode A". The agent does NOT
     need to stop here as long as mode B / C / D is connected (because MCP and
     REST can export assets directly from the Figma file). The agent only stops
     here if mode A is the only available mode AND the asset bundle is missing.

5. Connection summary report (REQUIRED)
   - The Architect Agent reports to the operator:
       Chrome extension: ✅ / ❌ <reason>
       Figma MCP server: ✅ / ❌ <reason>
       Figma REST API:   ✅ / ❌ <reason>
       Asset bundle:     ✅ <count> files / ❌ missing
       → Selected mode:  D (default) / B / C / A
   - The operator confirms the selected mode before any code is written.
```

### The "ask user when disconnected" rule

The agent must **never** silently degrade. When any of the four checks above fails, the response must always be:

> *"I tried to run the connection check for [tool name] and got [exact error]. The available fallback is [other mode]. Do you want me to (a) wait while you connect [tool], (b) proceed in [other mode] and document the gap in the drift report, or (c) abort this run?"*

Wait for the user's explicit answer. Do not assume.

### Mode-aware workflow

Once a mode is chosen and confirmed, the agent uses it consistently across the run. Mode-specific tasks:

| Task | Mode D (DEFAULT — full-stack) | Mode B (Chrome + MCP) | Mode C (Chrome + REST) | Mode A (Chrome only) |
|---|---|---|---|---|
| List children of target frame | one MCP `get_file_nodes` call (REST as backup) | one MCP `get_file_nodes` call with `depth=2` | one REST `/v1/files/:key/nodes?ids=...&depth=2` call | scroll layers panel manually |
| Read leaf element colors | parse JSON from cached MCP tree fetch | one MCP `get_node` call per leaf | parse JSON from a single REST tree fetch | double-click into element + read inspector |
| Export an icon as SVG | MCP `export_image` (REST as backup) | MCP `export_image` call with `format=svg` | REST `/v1/images/:key?ids=...&format=svg` | NOT POSSIBLE — must come from kickoff bundle or operator |
| Export a raster logo at @2x | MCP `export_image` with `scale=2` (REST as backup) | MCP `export_image` with `scale=2` | REST `/v1/images/:key?ids=...&scale=2` | NOT POSSIBLE — must come from kickoff bundle or operator |
| Read all color variables in the file | one MCP `get_local_variables` call (REST as backup) | one MCP `get_local_variables` call | one REST `/v1/files/:key/variables/local` call | manual click on each variable in the right panel |
| Verify the rendered chunk matches Figma | side-by-side screenshot via Chrome extension | same — the Chrome extension is the only way to see the live React build | same | same |

> **Visual verification is always done in Chrome, regardless of mode.** MCP and REST give you data, not eyes. The Verifier Agent always uses the Chrome extension to compare the rendered React build against the Figma canvas.

---

## 3b. Exact-Assets Requirement for VISUAL assets (NON-NEGOTIABLE)

**Every visual asset in every component must come directly from the Figma file. Generic icon libraries, inline SVG approximations, and "looks close enough" placeholders are all rejected.**

This is the single most important rule in this spec. It is the difference between a design system that the design team can actually rely on and one that quietly drifts every release.

> **Scope of this rule.** §3b governs *visual* content only: icons, logos, images, fonts, colors, text copy, spacing, shadows, borders. It does **not** govern headless behavior libraries (shadcn/ui, Radix, cva, tailwind-merge, React Aria, etc.), which ship accessibility and state management, not pixels. Those libraries live under §3c and are explicitly encouraged. Freezing a third-party icon library version does not help because the glyph is wrong on day one, but freezing a headless primitive library is fine because it has no opinionated visuals until the team styles it.

### What counts as an "asset"

| Asset type | Source of truth | Acceptable formats |
|---|---|---|
| **Icons** (chevrons, stars, money bag, check, info, arrow, etc.) | The Figma file's own icon library (e.g. "RC Custom Icon Library") | SVG files exported from Figma, checked into `packages/ui/src/components/icons/svg/`, and imported as React components (e.g. via `vite-plugin-svgr` or `?react` suffix) |
| **Logos** (company brand marks, partner logos, contractor logos in this project) | Figma image fills | SVG if vector, PNG @1x **and** @2x if raster, checked into `apps/web/public/logos/` or as imports under `packages/ui/src/assets/logos/` |
| **Photographs / illustrations** | Figma image fills | PNG / JPG / WebP at the resolutions used in the design |
| **Colors** | The Figma file's color variables (the `Colors` mode under `Local variables`, or the `1. TailwindCSS` mode if the file aliases Tailwind tokens) | CSS variables in `@theme { ... }` of `styles.css`, **named identically** to the Figma variable names (1:1 mapping). No invented aliases. |
| **Text** | The literal strings written in the Figma frame | Hard-coded in the React component or, for repeated copy, exported as constants. Do not paraphrase, do not "improve" — match Figma byte-for-byte. |
| **Fonts** | The Figma file's text styles | The exact font family, size, weight, line-height, and letter-spacing per text style. Wire the font globally; per-element styles must match the Figma text style values. |
| **Font colors** | The Figma file's color variables, applied via the matching text style | Use `text-[#hex]` only if the variable is unnamed; otherwise reference the CSS variable from §7. |
| **Icon + text placement** | The Figma frame's auto-layout settings (flow, gap, padding, alignment) | Tailwind flex/grid classes that produce the **same** measured pixel positions as Figma. Verify with the Verifier Agent's screenshot comparison. |
| **Shadows** | Figma's "Effects" panel | Identical CSS `box-shadow` syntax with the same X / Y / blur / spread / color / opacity. |
| **Strokes / borders** | Figma's "Stroke" panel | Identical width, color, and alignment (inside / outside / center). |

### What is forbidden

- ❌ **`lucide-react`, `react-icons`, `heroicons`, `phosphor-icons`, `tabler-icons`, or any other third-party icon set.** They are not from Figma and they do not match Figma's glyphs. Even if they look "close enough," the wrong rounded corner or stroke width is a drift the design team will catch.
- ❌ **Hand-rolled inline `<svg>` icons** that the agent invented. These are even worse than third-party libraries because they have no canonical source and cannot be regression-tested.
- ❌ **Text/letter logos** as a substitute for a real logo image. A real raster brand mark cannot be approximated with `<text>` and a few `<rect>`s.
- ❌ **Eyeballed hex codes.** If the value isn't from a Figma variable read directly off a leaf element, it does not belong in the React code.
- ❌ **Paraphrased copy.** "Submitted 2 days ago" in Figma must be `Submitted 2 days ago` in React, not "Submitted two days ago."
- ❌ **Invented spacing.** Padding and gap values must be the literal Figma numbers, not "looks about right."

### What to do when an asset is not yet supplied

There will always be a gap at project kickoff between "what Figma has" and "what the design team has actually exported and handed over." The rule for that gap:

1. **Do not silently substitute.** Never replace a missing asset with a generic library icon or a `<div>Logo</div>`.
2. **Render a clearly-styled "pending asset" placeholder** that any reviewer can spot at a glance. The placeholder should:
   - Use a hatched / striped / outlined visual style that does not look like real content.
   - Carry a `data-pending-asset="true"` attribute on the root SVG / image element so a global find-and-replace can identify every placeholder once the real assets land.
   - Be consolidated in a single `Icons.tsx` file (for icons) or a single `assets/placeholders/` folder (for images), so the swap procedure when the real bundle arrives is mechanical.
3. **Log every missing asset in the Drift Report** (§13) under "External assets needed from the design team."
4. **Block the Code Reviewer Agent's sign-off** until either the real asset is in place or the placeholder is explicitly noted in the drift report. A chunk with an undocumented placeholder is not done.

### How to actually obtain the assets

The reliable paths, in order of preference:

1. **Design team hands you a zip** containing every icon and image as part of the kickoff bundle (§15). This is by far the best path.
2. **Operator with a Figma editor seat** opens each icon / image in Figma and uses **Right-click → Copy/Paste as → Copy as PNG** (or `Cmd+Shift+C` for SVG copy). Paste into the repo. Slow but works.
3. **Figma REST API** with a token that has read access to the file: `GET /v1/images/:file_key?ids=<node_id>&format=svg` returns a temporary URL to the rendered SVG. Batched, rate-limit-aware. Use as a fallback when (1) and (2) are unavailable.
4. **The Figma `figma-developer-mcp`** server running locally. Same caveats as (3) — rate-limited per token.
5. **Hand-crafted placeholder** as described in "What to do when an asset is not yet supplied" above. Last resort, must be logged in the drift report.

### How to verify assets are exact (Verifier Agent procedure)

For every chunk that uses an icon or image:

1. Open the chunk in Storybook (the review surface from §14) at 100% zoom.
2. Open the matching Figma node at 100% zoom in the second Chrome tab.
3. Take a side-by-side screenshot.
4. **Pixel-compare** the icon glyphs at 200% zoom on both sides. Look for: stroke width, corner radius, terminal shape, internal cutouts, fill vs outline, exact bounding box.
5. **Pixel-compare** the icon position relative to the adjacent text. Measure the gap in pixels in both the Figma inspector and the rendered DOM (`getBoundingClientRect`). They must match exactly.
6. Verify the icon's color matches the Figma fill via color picker.
7. If anything is off, the chunk fails verification and goes back to the Builder.

> **The rule:** if a Verifier or a designer can identify a glyph as "the wrong icon" — even subtly — the chunk is not done.

---

## 3c. Component Primitive Layer (shadcn/ui — REQUIRED)

**Every interactive component in the design system sits on top of shadcn/ui primitives.** The Builder Agent does not hand-roll dropdowns, modals, checkboxes, accordions, tooltips, popovers, tabs, or buttons from raw `<select>` / `<input>` / `<div>`. It generates the matching shadcn primitive, then styles it to match Figma via the project's design tokens.

### Why this is a requirement, not a suggestion

- **Accessibility.** shadcn primitives use Radix under the hood, which gives real keyboard navigation, focus management, ARIA roles, portal behavior, escape-key handling, and click-outside dismissal. Hand-rolled equivalents almost always ship broken on at least one of these dimensions, and the failures are invisible to the Verifier Agent's screenshot-based checks.
- **Consistency.** A `cva`-driven variant API keeps every component's prop shape (`variant`, `size`, `state`) aligned across the library. New components inherit this shape for free.
- **Maintainability.** shadcn is copy-paste code that lives in the repo, not a black-box npm dependency. The team owns the source file and can restyle or extend it freely.
- **Zero visual drift risk.** shadcn primitives have no opinionated visuals until the team styles them. Every pixel still comes from Figma via the project's tokens, so §3b is not violated.
- **Speed.** Not rebuilding a focus-trapped dialog from scratch on every project is the single biggest "move fast" win this spec offers.

### Required primitive coverage (generated at project kickoff)

At project kickoff the Architect Agent populates `packages/ui/src/components/ui/` with **at minimum** the following primitives, regardless of whether the first screen uses all of them. This is the baseline primitive set every project starts with:

| Primitive | Used for |
|---|---|
| `button` | Every CTA, icon button, and toolbar button |
| `input` | Every text field |
| `textarea` | Every multi-line text field |
| `select` | Every dropdown / picker |
| `checkbox` | Every checkbox |
| `radio-group` | Every single-select radio |
| `switch` | Every toggle |
| `dialog` | Every modal |
| `popover` | Every floating panel |
| `dropdown-menu` | Every menu / overflow menu |
| `tooltip` | Every hover tooltip |
| `tabs` | Every tabbed section |
| `accordion` / `collapsible` | Every expand / collapse section |
| `card` | Every card shell |
| `badge` | Every pill / label |
| `separator` | Every divider |
| `label` | Every form label |
| `toast` / `sonner` | Every transient notification |

If Figma shows an element that doesn't fit any of the above (e.g. a `combobox`, a `command` palette, a `drawer`), the Architect Agent adds the matching shadcn primitive *before* the Builder starts on that chunk. **Never hand-roll behavior.**

### How to generate the primitives (two paths — the agent picks whichever works in its environment)

**The shadcn CLI is interactive by default.** `npx shadcn@latest init` prompts for style, base color, CSS variables, aliases, and icon library, and an agent running it inside a non-interactive Bash shell will hang waiting for stdin. That is a real failure mode — it is the single most common way Phase 0 step 6.b goes off the rails. The spec gives you two paths so you never get stuck:

#### Path A — CLI with a pre-committed `components.json` (preferred when it works)

This path uses the shadcn CLI non-interactively by pre-committing `packages/ui/components.json`. Because `components.json` already answers every question the interactive init flow would ask, the CLI can skip straight to adding primitives. Required structure:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "src/components",
    "utils": "src/lib/cn",
    "ui": "src/components/ui",
    "lib": "src/lib",
    "hooks": "src/hooks"
  }
}
```

Two important notes about this file:

- **Do NOT include the `iconLibrary` key.** Omitting it forces the operator through the manual icon-swap step (see §3c "post-`shadcn add` cleanup" below) so lucide never ends up in the repo.
- **Commit this file before running any `shadcn add` call.** If it is missing, the CLI will prompt for every field and the agent will hang.

Then the Architect Agent runs, one primitive at a time, non-interactively:

```bash
npx shadcn@latest add button --yes --overwrite
npx shadcn@latest add input --yes --overwrite
npx shadcn@latest add select --yes --overwrite
# ...and so on for every primitive in the baseline table above.
```

`--yes` skips confirmation prompts. `--overwrite` allows a re-run to be idempotent. If the CLI still prompts or errors out (e.g. it cannot resolve a peer dep, or the version of shadcn that happens to be on npm has a regression), switch to Path B immediately instead of fighting the CLI.

#### Path B — Hand-author the primitives from the shadcn docs (always works)

shadcn is fundamentally copy-paste code. Every primitive page at `https://ui.shadcn.com/docs/components/<name>` shows the full source for that primitive. The agent (or operator) can create the file at `packages/ui/src/components/ui/<name>.tsx` and paste the source in, no CLI needed. This path is:

- **100% equivalent** to Path A's output. There is no special magic the CLI adds; it only fetches the same source the docs page shows and drops it in a file.
- **Always non-interactive.** No shell prompts, no network races, no CLI version drift.
- **The right fallback** whenever Path A hangs, errors, or the agent does not have reliable network access to the shadcn registry.

When taking Path B, the agent still installs the Radix peer dependency for that primitive (e.g. `pnpm --filter @kds/ui add @radix-ui/react-select` for a `select` primitive). The shadcn docs page lists the exact peer deps near the top.

Both paths produce the same end state: a file at `packages/ui/src/components/ui/<name>.tsx` whose contents are the standard shadcn "new-york" style primitive, ready for the manual post-add cleanup below.

### How to style a shadcn primitive to match Figma

After the primitive file exists on disk (via Path A or Path B), the Builder Agent does the following before consuming it in a domain component:

1. Open the file at `packages/ui/src/components/ui/<name>.tsx`.
2. Replace every default Tailwind class with the project's design tokens from §7. If Figma specifies `bg-[var(--color-orange-500)]`, that is what the variant uses, not shadcn's default `bg-primary`.
3. Add the variants Figma specifies (default, hover, focus, disabled, loading, error) to the `cva` call at the top of the file. The variant names should match the Figma variant names 1:1 where possible.
4. Do **not** delete the Radix primitive imports. Do **not** rewrite the ref forwarding. Do **not** remove the `displayName`. Only touch the className strings and the `cva` variant config.
5. Run the post-`shadcn add` cleanup (see below) to swap every `lucide-react` import for an import from `packages/ui/src/components/icons/Icons.tsx`. This step is **mandatory** and runs regardless of which path generated the file.
6. Compose the project's domain components (`BidsTableCard`, `ContractorHeader`, `ComparisonFooter`, etc.) on top of these primitives. A `Button` inside `ComparisonFooter` is an import from `packages/ui/src/components/ui/button`, never a raw `<button className="...">`.
7. Every chunk that touches an interactive element must show the underlying primitive in its Storybook story (e.g. `ComparisonFooter.stories.tsx` explicitly renders the `Button` primitive in all its variants, in addition to the assembled footer).

### What is forbidden

- ❌ **Hand-rolled `<select>`, `<input type="checkbox">`, or `<button>` with custom styling in the domain components.** Use the shadcn primitive.
- ❌ **Non-shadcn headless libraries** (Headless UI, Reach UI, Ariakit, etc.) unless the operator has explicit written approval and the reason is logged in the drift report. shadcn is the standard primitive layer.
- ❌ **Installing `@radix-ui/*` as a direct dependency of a domain component.** Radix comes in via shadcn's generated files. Skipping the shadcn layer loses the token styling and variant API.
- ❌ **Deleting the `packages/ui/src/components/ui/` folder** and replacing with hand-rolled components. This is exactly the regression §3c exists to prevent.
- ❌ **Wrapping a shadcn primitive in a wrapper that re-implements its behavior** (e.g. a custom `<Select>` that renders a `<div role="listbox">`). If the primitive doesn't do what you need, extend its `cva` variants, don't replace its behavior.

### Allowed behavior libraries (explicitly permitted)

The following ship behavior, not pixels, and are explicitly allowed under §3c. They are the opposite of the third-party icon libraries forbidden in §3b, because they cannot introduce visual drift:

| Library | Purpose | Notes |
|---|---|---|
| `@radix-ui/*` | Accessibility and state primitives | Comes in via shadcn. Do not install directly. |
| `class-variance-authority` (`cva`) | Variant API | Used inside every shadcn-generated file. |
| `clsx` + `tailwind-merge` | Conditional class merging | Expose via the project's `cn()` helper in `packages/ui/src/lib/cn.ts`. |
| `tailwind-variants` | Alternative to `cva` | Only if the team explicitly prefers it over `cva`. Pick one, not both. |
| `react-aria` / `react-aria-components` | Accessibility primitives | Only when a shadcn primitive does not cover the use case. Log in the drift report. |
| `cmdk` | Command palette | Pairs with shadcn's `command` primitive. |
| `vaul` | Drawer | Pairs with shadcn's `drawer` primitive. |
| `sonner` | Toast notifications | Pairs with shadcn's `sonner` primitive. |
| `react-hook-form` + `zod` | Form state and validation | Only if the project has real forms. Compose with shadcn `form`. |
| `date-fns` | Date formatting | For text rendering only, no date-picker UI without a shadcn primitive. |

Any other runtime dependency must be justified against §3b first (does it ship pixels?) before it can be added. If it ships pixels, it is forbidden under §3b. If it ships behavior, it is allowed under §3c, must be pinned to a specific version in `package.json`, and must be reviewed by the Code Reviewer Agent against the §17 code quality bar.

### `lucide-react` is forbidden — everywhere, including inside shadcn primitives

There is **no** carve-out for `lucide-react` or any other third-party icon library. Every icon in the project, including icons that appear inside shadcn primitives (the chevron inside `Select`, the check inside `Checkbox`, the X inside `Dialog`, the caret inside `Accordion`), must come from the project's own icon module at `packages/ui/src/components/icons/Icons.tsx`, which is a single source of truth for every glyph and is swapped for Figma-exported SVGs when the design team delivers the asset bundle.

This rule applies without exception because:

- A lucide chevron and a Figma chevron almost never match. Different stroke width, different corner radius, different terminal shape. The design team catches it at review and the chunk fails verification.
- Keeping `lucide-react` installed "just for the primitives" pulls a large icon chunk into the bundle that the team cannot trim without ripping it out later. Easier to not install it in the first place.
- Having two icon modules (lucide for primitives, `Icons.tsx` for domain) creates two places to update when the design team hands over the real asset bundle. One module means one swap.

### Post-`shadcn add` cleanup procedure (MANDATORY)

Because shadcn's generated primitive files ship with `lucide-react` imports by default, every `npx shadcn@latest add <name>` call must be followed by a manual cleanup step **before** the new primitive is committed:

1. Open the generated file under `packages/ui/src/components/ui/<name>.tsx`.
2. Find every `import { ... } from "lucide-react"` statement.
3. Replace each imported icon with the matching export from `packages/ui/src/components/icons/Icons.tsx`. If the matching icon doesn't exist yet in `Icons.tsx`, add it there (as a placeholder with `data-pending-asset="true"` until the Figma export lands, per §3b).
4. Delete the `lucide-react` import entirely.
5. Run `pnpm typecheck` to confirm the swap is clean.
6. Grep the whole monorepo for any remaining `lucide-react` import: `grep -r "from ['\"]lucide-react['\"]" packages apps` must return zero matches.
7. Confirm `lucide-react` is not listed as a dependency in any `package.json`. If it is, run `pnpm --filter <pkg> remove lucide-react`.

This cleanup is part of the Architect Agent's step 6.b in Phase 0 (§6) and is re-run by the Code Reviewer Agent on every PR that adds or regenerates a shadcn primitive.

### Examples — what's allowed and what isn't

- ✅ `packages/ui/src/components/ui/select.tsx` imports `ChevronDownIcon` and `CheckIcon` from `../icons/Icons`.
- ✅ `packages/ui/src/components/ui/checkbox.tsx` imports `CheckIcon` from `../icons/Icons`.
- ✅ `packages/ui/src/components/bids-table-card/BidsTableCard.tsx` imports `MapPinIcon`, `ClockIcon`, etc. from `../icons/Icons`.
- ❌ Any file in any package importing from `lucide-react`, `react-icons`, `heroicons`, `phosphor-icons`, `tabler-icons`, or any other third-party icon set.
- ❌ `components.json` with `"iconLibrary": "lucide"` — the `iconLibrary` key should be **absent** from `components.json` so operators are forced through the manual swap step.
- ❌ Leaving `lucide-react` in `package.json` "just in case."

> **The rule:** §3b keeps the pixels honest. §3c keeps the behavior honest. Together they forbid every third-party icon library, whether it lives in a domain component or inside a shadcn primitive.

---

## 3d. Install-Path Validation (REQUIRED before hand-off)

The design system is only "done" when it can be dropped into a consuming application **without any config mirroring**. This is enforced by shipping a second workspace app (`apps/nextjs-install-check/` in this project) that mirrors the target application's assumptions and imports a representative subset of components.

### What the install-check harness must prove

1. **No config mirroring.** The harness has no `tailwind.config.ts`, no token file of its own, and no re-declaration of `@theme` variables. It imports the ui package's stylesheet once at the layout root and nothing else. Semantic tokens, `@source` directives, Radix peer deps, and primitive styling all flow from `@kds/ui`.
2. **Fonts inherit, not hard-code.** The harness declares whatever `next/font` variables the target app uses (for the reference app: `Montserrat`, `Merriweather`, `Marcellus`, `IBM Plex Mono`) at the layout root and overrides `--font-sans-override` in app CSS. Every ui-package component renders in the target app's font without any component file changing.
3. **All Radix peer deps are declared in `@kds/ui`'s `package.json`.** The harness does a single `pnpm install` at the workspace root and every primitive resolves. No silent peer-dep errors at runtime.
4. **Every file that uses a hook, an event handler, or composes a Radix primitive carries `"use client"`.** Next.js App Router treats files as Server Components by default. A component that uses `useState`, `useId`, `useRef`, or imports from a Radix primitive must be marked `"use client"` at the top of the file, otherwise the target app's build fails with `React Hook only works in a Client Component`. This is the single most common install-path bug; the harness catches it early because the harness itself is a Next.js build.
5. **Zero console errors and zero hydration warnings.** Pages load clean. No missing modules, no CSS rules targeting selectors that don't exist, no layout shifts from incorrectly-loaded fonts.

### The harness layout

`apps/nextjs-install-check/` is a minimal Next.js 15 App Router project with:

```
apps/nextjs-install-check/
├── package.json              # depends on "@kds/ui": "workspace:*"
├── next.config.mjs           # transpilePackages: ["@kds/ui"]
├── postcss.config.mjs        # @tailwindcss/postcss only
├── tsconfig.json             # standard Next.js settings
└── src/app/
    ├── layout.tsx            # declares next/font variables at <body>
    │                         # imports "@kds/ui/styles.css" before "./globals.css"
    ├── globals.css           # only overrides --font-sans-override
    └── page.tsx              # renders atoms + one organism from @kds/ui
```

The harness is committed to the repo alongside `apps/web` (the assembled screen) so every future operator who runs `pnpm install && pnpm --filter @kds/nextjs-install-check build` exercises the install path without any additional setup.

### When the harness runs

- **Phase 0 kickoff** (§6 step 6.h): the Architect Agent builds the harness alongside the main app to confirm the empty baseline installs cleanly before any chunk work begins.
- **Per chunk** that adds a new primitive or rewires a domain component onto a new primitive: the Code Reviewer Agent re-runs `pnpm --filter @kds/nextjs-install-check build` as part of the §17 code-quality gate. If the harness breaks, the chunk is rejected.
- **Before final hand-off**: a full smoke pass on the harness with Chrome extension screenshots confirms every primitive and every shipped organism renders under the target app's font / token conditions.

### What the harness does NOT test

- Visual pixel-perfect fidelity against Figma. That's §6a's job.
- Production deployment to Vercel. That's §16's job.
- Performance / bundle size. That's a follow-up workstream if needed.

The harness's only job is to prove the install path is frictionless. If the harness builds green and renders the subset correctly in the target app's font stack, §3d is satisfied.

> **The rule:** a design system that breaks in the consumer app is not shipped. The install-check harness is the fastest way to find breakage before the consumer's team finds it.

### The consumer-side install guide

Every project ships an `INSTALL.md` at the repo root that tells the consuming application's team exactly how to drop `@kds/ui` into their Next.js app. This file is the contract between the design system and its consumers, and it is kept in sync with the harness so both describe the same procedure. Required sections:

1. **Prerequisites** — Next.js version, React version, Tailwind version, package manager.
2. **Install the package** — workspace reference, tarball, or git dependency.
3. **`next.config.mjs`** — `transpilePackages: ["@kds/ui"]`.
4. **Layout import order** — `@kds/ui/styles.css` first, `./globals.css` second.
5. **`next/font` setup** — the exact font variable declarations the consuming app uses.
6. **`--font-sans-override` override** — the single CSS line that swaps the ui package's Inter fallback for the consuming app's font stack.
7. **Optional token overrides** — how to rebrand colors without touching component source.
8. **Component usage example** — the minimum code a consuming page needs to render a primitive.
9. **Common failure modes and fixes** — a troubleshooting table covering missing `"use client"` errors, font fallback issues, import-order issues, `transpilePackages` missing, etc.
10. **Reference harness** — point at `apps/nextjs-install-check/` for the known-green baseline.

The reference implementation of this guide lives at [`INSTALL.md`](./INSTALL.md) in this repo.

---

## 4. The Agent Roster

Each project uses a **team of specialized agents**, not one generalist. Spawn each one with a clear, narrow responsibility. The human operator orchestrates them.

> **Every agent below has a "must verify locally" responsibility.** No agent is allowed to declare its work complete without having actually run the dev server and observed the result. "It compiles" is not verification. The agent must have screenshotted the chunk in the running app and compared it against the matching Figma node.

| Agent | Responsibility | Must verify by | When to invoke |
|---|---|---|---|
| **Architect Agent** | Decides the project structure, stack versions, folder layout, token strategy, and naming conventions. Runs the §3a connection check and chooses the operating mode. **Runs `npx shadcn@latest init` inside `packages/ui` and generates the §3c baseline primitive set before any chunk begins.** Wires the font import and global resets into the shared `packages/ui/src/styles.css` (not the app-only stylesheet) per §13a.g. Produces the initial scaffolding plan. | Running `pnpm install`, `pnpm dev`, `pnpm storybook`, `pnpm test`, `pnpm typecheck`, `pnpm build` to confirm every command in §15 actually works on a clean checkout. Confirming the shadcn primitive folder `packages/ui/src/components/ui/` is populated with the §3c baseline set. Confirming Storybook renders the same font as the app. | **Once** at project kickoff, and again whenever a structural decision is needed. |
| **Figma Inspector Agent** | Drives the **Claude Chrome extension** (and optionally MCP / REST API) to open the Figma link in the browser, navigate to each frame/layer, and read the Figma right-hand inspector panel. Extracts variables/tokens, color styles, text styles, spacing, effects, auto-layout settings, and component structure. Produces a structured "design manifest" for each screen and chunk. | Reading at least three leaf elements per chunk and recording the exact hex/font/spacing values, not the wrapper-only summary. The manifest must show the values came from leaves, not eyeballs. | At the start of every screen, and again per chunk. |
| **Builder Agent** | Implements the React components for one chunk at a time using the design manifest. **Composes every interactive element on top of the shadcn primitives generated by the Architect Agent under §3c. Never hand-rolls selects, checkboxes, buttons, dialogs, popovers, dropdowns, tabs, or accordions.** If the chunk needs a primitive that isn't in the baseline set, the Builder stops and asks the Architect Agent to add it via `npx shadcn@latest add <name>` before proceeding. Wires up tokens, variants, props, and Storybook stories. Uses placeholder icons from the consolidated `Icons.tsx` module if real assets are not yet supplied (per §3b). | Running the dev server and confirming the chunk renders without errors AND that every prop combination in the Storybook story produces a valid render. Confirming (via grep or a file listing) that the chunk's domain component imports from `packages/ui/src/components/ui/*` for every interactive element, not from raw HTML primitives. | Per chunk. Never give it a whole screen at once. |
| **Code Reviewer Agent** | Reviews the Builder's output against §17 (Code Quality Bar). Checks for type safety, reusability, accessibility, dead code, hard-coded values that should be tokens, and adherence to the architecture. Blocks merge if any §17 rule fails. | Running `pnpm typecheck` and `pnpm lint` and reading every diff hunk. Must produce a written checklist showing each §17 rule passing. | After the Builder finishes a chunk, before the Verifier. |
| **Tester Agent** | Writes unit tests and interaction tests (Vitest + Testing Library, plus Storybook play functions for interactive states). Coverage targets: rendering with default props, every variant, every interactive state, every accessibility-relevant prop. | Running `pnpm test` and confirming every new test passes AND the chunk's coverage measured against §17 targets. | After the Code Reviewer passes a chunk. |
| **Verifier Agent (Visual QA)** | Uses the **Claude Chrome extension** to open two browser tabs side-by-side: one on the local dev server / Storybook, one on the matching Figma frame. Takes screenshots of both at matching viewport sizes and reports pixel-level diffs (spacing, color, font, radius, shadow, alignment, icon position). Follows the §6a procedure exactly. | Producing a side-by-side image AND a written diff report. The Verifier's word alone is not sufficient — it must produce the artifact. | After the Tester passes a chunk. **This is the final pixel-perfect gate.** |
| **Release Agent** | Handles the Vercel deployment, environment variables, build verification, and final smoke test of the deployed URL using the Claude Chrome extension. Asks the operator for explicit per-deploy permission per §16. | Re-running the Verifier procedure against the deployed Vercel preview URL (not just localhost) to catch build-time CSS/asset transforms. | Once per milestone (e.g. each completed screen) and at final delivery. |

> **Rule:** Agents must stay in their lane. If the Builder starts reviewing its own code or the Verifier starts editing files, stop and re-route. Specialization is what keeps quality high.

> **Hand-off rule:** When agent A finishes its work and hands off to agent B, the hand-off must include the artifact agent A produced (the design manifest, the diff report, the test results, the side-by-side screenshot). Verbal hand-offs ("I think it looks fine") are rejected.

---

## 5. The Core Principle: **Start Small, Verify Small**

Do not ask any agent to "build the whole screen." That always produces drift from Figma.

Instead, follow the **Screen → Chunk → Sub-chunk** hierarchy:

```
Project
└── Screen 1
    ├── Chunk: Header
    │   ├── Sub-chunk: Logo
    │   ├── Sub-chunk: Nav links
    │   └── Sub-chunk: CTA button
    ├── Chunk: Hero
    ├── Chunk: Feature section
    ├── Chunk: Pricing table
    └── Chunk: Footer
└── Screen 2
    └── ...
```

**Rule of thumb:** A chunk is "small enough" if the Verifier Agent can screenshot it and eyeball-compare it to Figma in a single view. If a chunk needs scrolling or scaling to compare, split it further.

You verify the **smallest unit first**, then assemble upward. A screen is only "done" when every chunk inside it has been independently verified pixel-perfect **and** the assembled screen has been verified pixel-perfect.

> **Hard-won lesson:** It is tempting, on a long screen, to "build all the chunks at structural fidelity, then polish everything at the end." **Do not do this.** Polishing 13 chunks at the end of a run is more expensive than polishing 13 chunks one at a time, because each chunk's Verifier loop is short and self-contained, while a final pass across an entire screen has to re-establish context for every component. Strict per-chunk verification is the cheap path, not the expensive one.

---
**DISCREPTANCIES DISCOVERED**
* Make sure `curl` command is *NOT* in "deny" list in any of your .claude/settings.json
* The only way to provide env var to Claude is via terminal command `$> export FIGMA_TOKEN=...`
* Safety: Create a new Chrome profile (e.g. RC Dev) - install Claude Chrome extension only under that profile. Login to Figma. Open Claude extension chat - login to Anthropic. Start Claud Code with `$> claude --chrome` - it should open a new window with 'Claude (MCP)' tab group {periodically there will be a permision popup - "Claude started debugging this browser"} https://code.claude.com/docs/en/chrome
* Agent installed `Big Shoulders Display` font. Need to curate Figma fonts vs the App, might get too heavy if we need to add fonts download just for couple of digits. Converting to SVG Icon might be a better path. Unless this is a good asset just for numericals.
* Per 6.b radix primitives are fallback if shadcn equivalent not found but it does exist https://ui.shadcn.com/docs/components/radix/progress
* Not sure what this `SimilarProjectIcon` in Icons.tsx is all about?

## 6. The End-to-End Workflow

### Phase 0 — Kickoff (once per project)

1. The team lead opens Claude Code in a clean project directory.
2. Make sure Chrome is open and signed into Figma with view access to the file. The Claude Chrome extension must be installed and connected to Claude Code.
3. Share the **Figma link** with the Architect Agent.
4. The Architect Agent:
   - Uses the Claude Chrome extension to open the Figma link in Chrome and confirm it can see the file.
   - Lists every top-level frame (screen) it found by reading the Figma pages/layers panel.
   - Proposes the project stack (latest compatible versions) and folder structure.
   - Defines the **design token strategy** — how Figma variables will map into the codebase (names, casing, theme structure). This mapping must be **1:1 with Figma variable names** so the code stays traceable.
5. The human operator reviews and approves the plan **before** any code is written.
5a. **KICKOFF COMPLETENESS CHECK (MANDATORY before step 6 begins).** The Architect Agent goes through §15 "What to Send the Team Alongside This Spec" line by line and confirms every required input has actually been received. If any of the following is missing, the agent **stops and asks the operator** before writing any code. Defaulting to assumptions ("we'll use Inter," "we'll pick a gray palette ourselves," "we'll skip the asset bundle for now") is **forbidden** — every missing input has a specific failure mode the pipeline will hit later if guessed:

    | §15 Item | If missing, what the pipeline will get wrong |
    |---|---|
    | 1. Figma file link | No source of truth. Stop immediately. |
    | 6. Asset bundle (icons, logos) | Placeholder icons ship to production. §3b violated. |
    | 7. Brand fonts | Harness (step 6.i) defaults to Inter and validates nothing. §3d violated. |
    | 9. Figma color variables export | Tokens invented or mis-mapped to semantic slots. §7 violated. |
    | 12. Figma REST API token | Mode D unavailable. Agent falls back silently. §3a violated. |
    | 13. Figma MCP server bootstrap | Same as above. Stops the connection check from passing. §3a violated. |
    | **14. Target application font stack** | **Install-check harness defaults to Inter and proves nothing. Taras's adjustment 3 violated.** |
    | 15. Target application repo reference (stack versions) | Peer-dep mismatches surface at real hand-off instead of during Phase 0. §3d violated. |

    The agent produces a short written "kickoff audit" report listing each §15 item and confirming receipt. If any item is marked "not provided," the agent **asks the operator the exact question** (e.g. "what `next/font` families does the target app declare at its layout root?") rather than filling in a default. Step 6 does not start until every line of the audit is marked received or the operator has explicitly accepted a documented fallback (which is then logged in the drift report).

6. **Only after approval AND the kickoff completeness check**, the Architect Agent runs the scaffolding steps below in this exact order. None of these are optional, and none of them can be deferred to "after the first chunk."
   - a. `pnpm install` in the monorepo root.
   - b. **Initialize shadcn per §3c using the two-path procedure.** First commit `packages/ui/components.json` with the exact structure shown in §3c (no `iconLibrary` key). Then **try Path A first**: run `npx shadcn@latest add <primitive> --yes --overwrite` for every primitive in the §3c baseline set (`button`, `input`, `textarea`, `select`, `checkbox`, `radio-group`, `switch`, `dialog`, `popover`, `dropdown-menu`, `tooltip`, `tabs`, `accordion`, `card`, `badge`, `separator`, `label`, `sonner`). **If the CLI hangs on any interactive prompt, errors out, or cannot resolve a dependency, immediately switch to Path B** (hand-author by copy-pasting each primitive's source from `https://ui.shadcn.com/docs/components/<name>` and installing the Radix peer deps manually). Do not spend more than one or two retries trying to fight the CLI — Path B always works and is 100% equivalent. Confirm `packages/ui/src/components/ui/` is populated and passes `pnpm typecheck`. **No chunk begins until this folder exists, every primitive has had its lucide imports manually swapped for `Icons.tsx` imports per §3c's post-add cleanup, and `pnpm typecheck` passes.**
   - b2. **Ship one Storybook story per primitive, in the same commit that adds the primitive.** For every file under `packages/ui/src/components/ui/*.tsx` (excluding `.test.tsx` and `.stories.tsx`), there must be a matching `<name>.stories.tsx` sibling file under the same folder with `title: "Primitives/<PrimitiveName>"` and at least one `Default` story that renders the primitive in its default variant. This is the **review surface** Taras uses to confirm each primitive works cleanly before any domain component composes on it. **Grep-verifiable gate:** the number of files matching `packages/ui/src/components/ui/*.tsx` (non-test, non-story) must equal the number of files matching `packages/ui/src/components/ui/*.stories.tsx`. If either count is higher, the Architect Agent stops and adds the missing stories before step 6.c begins. The pipeline is **not allowed to proceed** to the font wiring or token wiring steps with an unstoried primitive in the tree.
   - c. **Wire the font and global resets into the shared stylesheet per §13a.g.** The `@import` for the brand font and all `html / body / #root` resets live in `packages/ui/src/styles.css`, not in `apps/web/src/app.css`. Confirm both Storybook's `.storybook/preview.ts` and the app's entry point import from this one file. Run `pnpm dev` and `pnpm storybook` in parallel and eyeball-confirm they render in the same font.
   - d. **Wire the Tailwind v4 `@source` directive into the same stylesheet that imports `tailwindcss`, per §13a.e.** If `packages/ui/src/styles.css` contains `@import "tailwindcss"` (the canonical setup), then `@source "./components/**/*.{ts,tsx}"` must live in that same file. Putting it in `apps/web/src/app.css` looks correct but silently drops every ui-package utility class. **Verify the wiring by running `pnpm build` and grepping the built CSS for a known ui-package color** (e.g. `grep -c "#F97316" apps/web/dist/assets/index-*.css`). If the count is zero, the `@source` is in the wrong file and the bundle is broken.
   - e. **Wire the semantic-first design tokens into `@theme { ... }` in `packages/ui/src/styles.css` per §7.** Use semantic names (`--color-primary`, `--color-muted`, `--color-accent`) populated by Figma values, not Figma palette names (`--color-orange-500`, `--color-gray-500`). Add `--font-sans` as a CSS variable that defers to `--font-sans-override` so a consuming Next.js app can override the font stack at the layout root without touching any component.
   - f. **Add `"use client"` to every ui/* primitive that composes a Radix primitive and to every domain component that uses React hooks (`useState`, `useId`, `useRef`, etc.) or event handlers.** This is the single most common install-path bug on Next.js App Router targets. The install-check harness in step 6.i catches it, but every primitive file should ship with the directive preemptively. See §3d.
   - g. **Create the drift report** at repo root (`DRIFT_REPORT.md`) from the §13 template with no chunks listed yet.
   - h. **Install changesets per §16a.** Run `pnpm add -Dw @changesets/cli && pnpm changeset init`, then edit `.changeset/config.json` to set `"privatePackages": { "version": true, "tag": true }` and remove any publish target. Add `changeset` and `changeset:version` scripts to the root `package.json`.
   - i. **Create the install-check harness per §3d — with the target app's EXACT font stack, not Inter.** Scaffold `apps/nextjs-install-check/` as a minimal Next.js 15 App Router project that consumes `@kds/ui` as a workspace dependency. The harness's `src/app/layout.tsx` must declare the **exact** `next/font` variables the target app uses (from §15 item 14 — typically Montserrat, Merriweather, Marcellus, IBM Plex Mono, or whatever stack the team lead supplied). **Using `Inter` alone is a hard failure.** The whole point of the harness is to catch assumptions that wouldn't hold in the target app; if the harness defaults to Inter, it validates nothing about real drop-in. Apply the font variables to `<body>` className, override `--font-sans-override` in `globals.css` to reference those variables, and render a representative subset on the index page that includes at least one of every primitive Taras called out (Card, Label, Select, Checkbox, Switch, DropdownMenu, Collapsible/Accordion). Run `pnpm --filter @kds/nextjs-install-check build` to confirm the install path is clean. **Grep-verifiable gate:** `grep -E "Montserrat\\|Merriweather\\|Marcellus\\|IBM_Plex_Mono\\|<the target app's actual font names>" apps/nextjs-install-check/src/app/layout.tsx` must return at least one match from the §15 item 14 list. `grep "^import .* Inter .* from ['\"]next/font/google['\"]" apps/nextjs-install-check/src/app/layout.tsx` must return zero matches **unless** the target app actually uses Inter (very rare — confirm with the team lead before accepting Inter). If the harness is Inter-only, the Architect Agent stops and rewrites `layout.tsx` before step 6.j begins.
   - j. **Ship `INSTALL.md` at repo root per §3d.** Write the 10-section consumer setup guide (prerequisites, install command, `next.config.mjs` `transpilePackages`, layout import order, `next/font` setup, `--font-sans-override` override, optional token overrides, component usage example, common failure modes and fixes table, reference harness link). This is the contract the consuming application's team follows when dropping `@kds/ui` into their real app.
   - k. Run `pnpm typecheck && pnpm test && pnpm build && pnpm build-storybook` across the whole workspace to confirm every command in §15 works on a clean checkout. Fix any setup errors **before** handing off to the Builder Agent.
   - l. **Run the Phase 0 Final Verification Script (MANDATORY).** Before declaring "ready for chunk 1," the Architect Agent executes the following block and every command must return the expected result. If any single command fails, the agent loops back to the relevant step and does not proceed.

        ```bash
        # 1. Typecheck across every workspace project.
        pnpm typecheck
        # EXPECT: "Done" on every workspace. Any TypeScript error stops Phase 0.

        # 2. Tests across every workspace project.
        pnpm test
        # EXPECT: every test file passes. Zero failures.

        # 3. Production build of the reference app.
        pnpm build
        # EXPECT: clean build, no warnings about @import order, no missing utility classes.

        # 4. Storybook static build.
        pnpm build-storybook
        # EXPECT: clean build with the Primitives/ section populated.

        # 5. Install-check harness build.
        pnpm --filter @kds/nextjs-install-check build
        # EXPECT: clean Next.js build with zero Server/Client boundary errors.

        # 6. @source wiring verified (ui-package utilities reach the built CSS).
        grep -c "<known-ui-package-hex>" apps/web/dist/assets/index-*.css
        # EXPECT: > 0. If 0, the @source directive is in the wrong stylesheet (step 6.d).

        # 7. Zero inline hex in component source.
        grep -rnE "(text|bg|border|fill|stroke|ring)-\[#" packages/ui/src apps/web/src apps/nextjs-install-check/src || echo "OK"
        # EXPECT: "OK" (grep found nothing). Any match means a component references a raw hex.

        # 8. Zero lucide-react imports anywhere.
        grep -rn "from ['\"]lucide-react['\"]" packages apps || echo "OK"
        # EXPECT: "OK". Any match violates §3c.

        # 9. components.json has no iconLibrary key.
        grep -c "\"iconLibrary\"" packages/ui/components.json
        # EXPECT: 0.

        # 10. Primitive count equals primitive-story count.
        PRIMITIVES=$(ls packages/ui/src/components/ui/*.tsx | grep -v '\.stories\.' | grep -v '\.test\.' | wc -l | xargs)
        STORIES=$(ls packages/ui/src/components/ui/*.stories.tsx 2>/dev/null | wc -l | xargs)
        echo "primitives=$PRIMITIVES stories=$STORIES"
        # EXPECT: equal counts. If STORIES < PRIMITIVES, step 6.b2 was skipped.

        # 11. @theme has NO appearance-named palette tokens.
        grep -cE "^\s*--color-(gray|orange|blue|red|green|yellow|cyan|slate|stone|zinc|violet|indigo|amber|pink|rose|teal|sky|emerald|lime|fuchsia|purple|neutral|warm|cool)-[0-9]+:" packages/ui/src/styles.css
        # EXPECT: 0. Any match means step 6.e shipped an appearance-named palette (forbidden by §7).

        # 12. Install-check harness uses the target app's font stack, not Inter-only.
        grep -cE "Montserrat|Merriweather|Marcellus|IBM_Plex_Mono|<target-app-font-names-from-§15-item-14>" apps/nextjs-install-check/src/app/layout.tsx
        # EXPECT: >= 1 match from §15 item 14. An Inter-only harness fails this gate
        # unless the target app actually uses Inter (confirmed with the team lead).

        # 13. Every Radix-composing primitive has "use client" at the top.
        for f in $(grep -l "@radix-ui" packages/ui/src/components/ui/*.tsx); do
          head -1 "$f" | grep -q '"use client"' || echo "MISSING use client: $f"
        done
        # EXPECT: no output. Any "MISSING use client" line means step 6.f was incomplete.

        # 14. INSTALL.md exists at repo root.
        test -f INSTALL.md && echo "OK"
        # EXPECT: "OK".
        ```

        The Architect Agent commits the output of this script to the kickoff audit (the one from step 5a). Any failure here is a Phase 0 blocker, not a deferred TODO.

   - m. Report to the operator: "kickoff audit complete, semantic tokens in `@theme` (no palette layer), shadcn baseline populated with `use client` directives and one story per primitive, fonts wired in shared stylesheet with target-app override, `@source` directive verified via CSS grep, drift report initialized, changesets configured, install-check harness green on the target app's font stack, INSTALL.md shipped, Phase 0 Final Verification Script all-green. Ready for chunk 1."

> **The rule:** steps 6.b, 6.c, 6.d, 6.e, 6.f, and 6.i are the six that protect against the known-recurring bugs: hand-rolled primitives (6.b), Storybook/app font mismatch (6.c), silent `@source` wiring drops (6.d), Figma-named tokens fighting the semantic layer (6.e), missing `"use client"` breaking Next.js App Router consumers (6.f), and unvalidated install paths (6.i). If the Architect Agent skips any of them, the project re-creates those bugs on day one and nobody notices until a reviewer opens Storybook, the install-check harness, or the consuming app and sees the breakage.

### Phase 1 — Per Screen

For each screen in the Figma file, in the order the design team specifies:

#### Step 1. Inspect (the **whole** target frame, not just its name)
- Hand the Figma frame URL (with the node ID) to the **Figma Inspector Agent**.
- It opens the URL in Chrome via the Claude Chrome extension, selects the frame, and reads the right-hand inspector panel layer-by-layer: variable names, color values, typography, spacing, auto-layout, effects, component instances, and any defined states/variants.
- **Critical:** the Inspector must list the **direct children of the target frame**, in the order they appear, and confirm with the operator that the planned chunk list matches what is actually inside that frame. It is very easy to confuse a top-level file frame with a chunk inside the target frame and end up building components that do not belong on the screen. Always sanity-check the chunk list by counting the children of the target frame in the layers panel.
- It produces a **design manifest** for that screen: list of chunks, all tokens used, all text styles, all spacing values, all component instances, all states/variants.
- The operator reads the manifest and confirms the chunk breakdown matches what they see in Figma.

#### Step 2. Chunk Plan
- Together with the Architect Agent, lock the chunk list and the build order. Always build **structural / layout chunks first** (header, footer, page shell), then **content chunks** (hero, sections, tables), then **interactive details**.

#### Step 3. Build → Verify Loop (per chunk)

This is the heart of the spec. Repeat for every chunk:

1. **Build** — Hand the chunk's design manifest to the **Builder Agent**. It implements the chunk and adds a Storybook story for it.
2. **Run locally** — The operator (or a helper agent) starts the local dev server and Storybook. The chunk must be reachable at a known URL.
3. **Verify** — The **Verifier Agent**, using the Claude Chrome extension:
   - Opens the chunk in one Chrome tab (localhost / Storybook).
   - Opens the matching Figma frame in a second Chrome tab and selects the node.
   - Takes a screenshot of each at the same viewport size as the Figma frame.
   - Reads the Figma inspector panel for the exact values, then compares: spacing, padding, margin, font family, font size, font weight, line height, letter spacing, color (exact hex/token), border radius, border width, shadow, alignment, hover/focus/active states, responsive breakpoints if defined.
   - **Drills into nested children of the chunk** (using ENTER inside the canvas, or by pressing Enter twice on a selected component instance) to read leaf-element fills. Reading the wrapper alone is not enough — most colors and exact dimensions live on inner shapes/text nodes, not on the wrapper.
   - **Toggles Dev Mode (Shift+D) when the file allows it** to read CSS-style properties directly. In view-only files, Dev Mode may be limited; fall back to selecting individual leaf elements and reading the Colors / Typography / Effects sections of the right-hand inspector.
   - Produces a **diff report**: every mismatch listed with the Figma value vs. the rendered value.
4. **Fix** — If the diff report is non-empty, hand it back to the Builder Agent. **Do not move on.** Repeat verify → fix until the diff report is empty.
5. **Interaction check** — For any chunk with interactive elements, the Verifier uses the Claude Chrome extension to click/hover/focus in the localhost tab and confirms each state matches the corresponding Figma variant.
6. **Review** — Hand the chunk to the **Code Reviewer Agent**. Address its feedback.
7. **Test** — Hand the chunk to the **Tester Agent**. It writes and runs the tests. All tests must pass.
8. **Mark chunk done.** Move to the next chunk.

#### Step 4. Assemble the Screen
- Once every chunk in a screen is individually verified, the Builder Agent assembles them into the full screen route.
- The Verifier Agent re-runs the full screen comparison against the Figma frame at multiple viewport sizes.
- Any drift introduced by assembly (spacing between chunks, page-level background, scroll behavior) is fixed before the screen is marked done.

#### Step 5. Screen Sign-Off
- The operator does a final manual eyeball pass.
- The Release Agent deploys a preview to Vercel. The Verifier runs one more screenshot pass against the **deployed** URL (not just localhost) to catch build-time differences.
- Screen is marked complete.

### Phase 2 — Repeat
Move to the next screen and repeat Phase 1.

---

## 6a. The Pixel-Perfect Per-Chunk Loop (mandatory procedure)

This is the **only** path to a pixel-perfect chunk. Skipping any step is the #1 cause of drift the next operator will hit. Follow it for every single chunk in every screen.

```
                ┌─────────────────────────────────┐
                │ 0. CONNECTION CHECK (per §3a)   │
                │    Architect Agent confirms     │
                │    Chrome / MCP / REST status   │
                └──────────────┬──────────────────┘
                               ▼
                ┌─────────────────────────────────┐
                │ 1. PLAN (Architect + Inspector) │
                │  • read Figma node               │
                │  • dump leaf colors, fonts,     │
                │    spacing, text, icons          │
                │  • produce design manifest       │
                │  • OPERATOR APPROVES manifest   │
                └──────────────┬──────────────────┘
                               ▼
                ┌─────────────────────────────────┐
                │ 2. BUILD (Builder Agent)         │
                │  • implement React component    │
                │  • add Storybook story w/       │
                │    every variant + state        │
                │  • use exact tokens, real or    │
                │    placeholder assets per §3b   │
                └──────────────┬──────────────────┘
                               ▼
                ┌─────────────────────────────────┐
                │ 3. RUN LOCALLY                   │
                │  • operator (or helper agent)   │
                │    runs `pnpm dev` + `pnpm      │
                │    storybook`                    │
                │  • chunk reachable at known URL │
                └──────────────┬──────────────────┘
                               ▼
                ┌─────────────────────────────────┐
                │ 4. CODE REVIEW (Reviewer Agent) │
                │  • §17 checklist                │
                │  • blocks if any rule fails     │
                └──────────────┬──────────────────┘
                               ▼
                ┌─────────────────────────────────┐
                │ 5. TEST (Tester Agent)           │
                │  • Vitest unit tests             │
                │  • Storybook play interactions   │
                │  • all tests pass                │
                └──────────────┬──────────────────┘
                               ▼
                ┌─────────────────────────────────┐
                │ 6. VISUAL VERIFY (Verifier)      │
                │  • Chrome extension opens       │
                │    Figma node + localhost       │
                │  • side-by-side screenshot      │
                │  • diff every visual property   │
                │    (see checklist below)        │
                └──────────────┬──────────────────┘
                               ▼
                       ┌───────┴────────┐
                       │ diff empty?    │
                       └───┬────────┬───┘
                       NO  │        │ YES
                           ▼        ▼
                  ┌────────────┐  ┌──────────────────┐
                  │ 7. FIX     │  │ 8. DRIFT REPORT  │
                  │  Builder   │  │   write row for  │
                  │  applies   │  │   chunk (clean   │
                  │  diffs     │  │   or with notes) │
                  └─────┬──────┘  └────────┬─────────┘
                        │                   ▼
                        │          ┌──────────────────┐
                        └─────►──► │ 9. CHUNK DONE    │
                                   │   move to next   │
                                   └──────────────────┘
```

### The Verifier's pixel-diff checklist (step 6)

For every chunk, the Verifier produces a written diff report covering **all** of the following. A chunk fails verification if any line is unchecked.

**Layout & dimensions**
- [ ] Width matches Figma absolute width to the pixel
- [ ] Height matches Figma absolute height to the pixel
- [ ] Padding (top / right / bottom / left) matches Figma layout panel literally
- [ ] Gap between children matches Figma layout panel
- [ ] Border radius matches Figma corner radius
- [ ] Border width and color match Figma stroke

**Colors**
- [ ] Background fill matches Figma exactly (read off the leaf, not eyeballed)
- [ ] Every text color matches the matching Figma text style
- [ ] Every icon fill / stroke color matches the matching Figma fill
- [ ] Every accent color (badges, pills, indicators) matches Figma

**Typography**
- [ ] Font family matches Figma text style
- [ ] Font size matches Figma text style (px-exact)
- [ ] Font weight matches Figma text style
- [ ] Line-height matches Figma text style
- [ ] Letter-spacing matches Figma text style
- [ ] Text content is byte-for-byte identical to Figma (no paraphrasing)

**Icons & images**
- [ ] Every icon is from the Figma icon library OR a clearly-marked placeholder logged in the drift report
- [ ] Every image is the real exported asset OR a clearly-marked placeholder logged in the drift report
- [ ] Icon position relative to its adjacent text matches Figma (verified via `getBoundingClientRect`)
- [ ] Icon size matches Figma

**Effects**
- [ ] Drop shadow X / Y / blur / spread / color / opacity match Figma exactly
- [ ] Inner shadows match Figma
- [ ] Blurs match Figma

**Interactive states**
- [ ] Default state matches Figma's default variant
- [ ] Hover state matches Figma's hover variant (if defined)
- [ ] Focus state matches Figma's focus variant (if defined)
- [ ] Active state matches Figma's active variant (if defined)
- [ ] Disabled state matches Figma's disabled variant (if defined)
- [ ] Every interactive element actually works (per §14a) — no placeholder buttons

**Responsiveness**
- [ ] Chunk renders correctly at the responsive mode declared in §14b
- [ ] Tested at 1440 / 1280 / 1024 viewports (or only the design width if mode is "Fixed-width")

> **The Verifier is the last gate.** A chunk leaves this loop only when the diff report is empty (or all remaining diffs are explicitly accepted by the operator and logged in the drift report). Anything less and the chunk goes back to step 2 with the diff list as the work order.

### Phase 3 — Final Delivery
1. All screens complete and verified.
2. Full Storybook published.
3. All tests green in CI.
4. Final Vercel **production** deployment.
5. Verifier Agent runs a full smoke pass on the production URL: every screen, every interactive element, every responsive breakpoint.
6. The **Drift Report** (§13) is written and committed to the repo.
7. Hand off the production URL + Storybook URL + repo + Drift Report to the design team for final acceptance.

---

## 7. Token Strategy (semantic-first, Figma-populated)

A "token" is any reusable design value: color, spacing, radius, type ramp, shadow, etc. The token layer is defined by **design intent**, not by Figma appearance. Names describe what a color _is for_, not what it _looks like_. Figma values populate the semantic slots; they do not name them.

### The rule

- ❌ `--color-orange-500: #F97316` — naming by appearance. Figma-first. Fragile to rebrands and themes.
- ✅ `--color-primary: #F97316` — naming by intent. Semantic-first. A brand repaint, an A/B theme, or a consuming app override changes the value without touching any component code.

**The `@theme` block must not contain any `--color-<palette-name>-<number>` style tokens, even if components never reference them.** A two-layer setup (palette at the bottom, semantic at the top) looks harmless on paper but has two failure modes:

1. **A future contributor sees the palette layer and starts using it** — `bg-gray-100`, `text-orange-500`, etc. — and the semantic-first rule quietly erodes one commit at a time.
2. **Taras opens `styles.css` during review** and rejects the presence of appearance-named tokens at face value, because the naming contradicts the adjustment he explicitly made (*"semantic layer first, Figma maps into that, not the other way around"*). Whether or not components consume them is beside the point; their existence in `@theme` is the violation.

If a semantic token needs a specific hex, **inline it into the semantic token**. Do not expose an appearance-named token layer:

```css
/* ❌ Wrong — two-layer, appearance-named palette */
@theme {
  --color-gray-500: #6b7280;
  --color-gray-100: #f3f4f6;
  --color-muted: var(--color-gray-100);
  --color-muted-foreground: var(--color-gray-500);
}

/* ✅ Right — single layer, semantic only */
@theme {
  --color-muted: #f3f4f6;
  --color-muted-foreground: #6b7280;
}
```

**Grep-verifiable gate:** `grep -E "^\\s*--color-(gray|orange|blue|red|green|yellow|cyan|slate|stone|zinc|violet|indigo|amber|pink|rose|teal|sky|emerald|lime|fuchsia|purple|neutral|warm|cool)-[0-9]+:" packages/ui/src/styles.css` must return zero matches. If it returns any, the operator removes those tokens and inlines their values into the semantic slots that reference them. The Architect Agent runs this grep as part of step 6.e and the Code Reviewer Agent runs it as part of §17F.

Every project ships the following shadcn-standard semantic token set in `packages/ui/src/styles.css` under `@theme`. These are the minimum set; projects add more semantic names (`success`, `warning`, `pending`, domain-specific slots) as Figma requires, never raw color names.

| Token | Semantic role |
|---|---|
| `--color-background` | Default page / surface background |
| `--color-foreground` | Default text on background |
| `--color-card` | Card surface background |
| `--color-card-foreground` | Text on card surface |
| `--color-primary` | Primary CTA / brand action |
| `--color-primary-foreground` | Text on primary surfaces |
| `--color-secondary` | Secondary surface / neutral fill |
| `--color-secondary-foreground` | Text on secondary surfaces |
| `--color-muted` | Low-emphasis surface (hovers, chips) |
| `--color-muted-foreground` | Low-emphasis text (labels, placeholders) |
| `--color-accent` | Accent / link / info highlight |
| `--color-accent-foreground` | Text on accent surfaces |
| `--color-destructive` | Error / destructive surface |
| `--color-destructive-foreground` | Text on destructive surfaces |
| `--color-border` | Default border color |
| `--color-input` | Form field border color |
| `--color-ring` | Focus ring color |

Components consume the resulting Tailwind utility (`bg-primary`, `text-foreground`, `border-border`), never a raw hex or a Tailwind palette name. If a component needs a color not covered by a semantic token, the operator adds a new token rather than inlining a hex.

### How Figma values map in

The Figma file typically uses either a Tailwind palette mode (literal appearance names like `orange-500`) or a variables mode with the designer's own names. Either way, the React project maps those Figma values **into** the semantic slots above:

- Figma `orange-500` (`#F97316`) is the brand action → becomes the **value populating** `--color-primary`.
- Figma `gray-500` (`#6B7280`) is low-emphasis text → becomes the value populating `--color-muted-foreground`.
- Figma `red-600` (`#DC2626`) is destructive → becomes the value populating `--color-destructive`.

Every project maintains a **token population table** in its README that documents this mapping. The semantic token names are the stable contract; the Figma values can change without breaking the component layer.

### Font family follows the same rule

The ui package's default `--font-sans` is exposed as a CSS variable (`var(--font-sans-override, "Inter", ...)`) so a consuming Next.js app can override the font stack at the layout root by setting `--font-sans-override` without touching a single component file. This is what makes the install-path validation in §3d pass cleanly against apps that use a different font system.

---

## 8. The Pixel-Perfect Definition of Done

A chunk or screen is **only** "done" when **all** of these are true:

- [ ] Every Figma variable/token used in the design exists in the codebase with the **same name**.
- [ ] Every color matches the Figma value exactly (no eyeballed hex codes).
- [ ] Every font family, size, weight, line-height, and letter-spacing matches Figma.
- [ ] Every spacing value (padding, margin, gap) matches Figma.
- [ ] Every border, radius, and shadow matches Figma.
- [ ] Every interactive state (default, hover, focus, active, disabled) matches Figma.
- [ ] Every responsive breakpoint defined in Figma is implemented and verified.
- [ ] Every icon is sourced from the **Figma file's own icon library** (exported as SVG, checked into the repo) — not from a third-party set, not from a hand-rolled approximation. See §3b for the exact-assets policy. If the real assets are not yet supplied, the chunk uses the consolidated `Icons.tsx` placeholder module and the missing assets are listed in the drift report.
- [ ] Every image asset (logo, photo, illustration) is sourced from a real exported file. If the asset cannot be exported from Figma, this is logged in the drift report (§13) and a placeholder is rendered with a clear visual style (`data-pending-asset="true"`) that signals "asset pending."
- [ ] Every text string in the React component is **byte-for-byte identical** to the matching string in the Figma frame. No paraphrasing, no rewording, no punctuation drift.
- [ ] Every color hex value comes from a Figma variable read off a leaf element via the inspector. No eyeballed colors.
- [ ] Every padding / gap / margin value is the literal number from the Figma layout panel. No "looks about right" spacing.
- [ ] Every icon's position relative to its adjacent text matches Figma to the pixel, verified with `getBoundingClientRect` and the Figma inspector's distance tool.
- [ ] The Verifier Agent's diff report for the chunk is **empty**.
- [ ] The Code Reviewer Agent has no outstanding blocking feedback.
- [ ] The Tester Agent's tests cover the chunk and all pass.
- [ ] The chunk has a Storybook story showing all variants/states (this is the **review surface** required by §2.4).
- [ ] **Every interactive element in the chunk is composed on top of a shadcn primitive from `packages/ui/src/components/ui/*` per §3c.** No hand-rolled `<select>`, `<input type="checkbox">`, `<button className="...">`, or custom modal wrappers. Verified by grepping the chunk's imports and confirming each interactive element routes through the primitive layer.
- [ ] **Every color, every spacing, and every border in the chunk references a semantic token (`bg-primary`, `text-foreground`, `border-border`), per §7.** No `text-[#...]`, no `bg-[#...]`, no inline `style={{ color: ... }}`. Grep-verified: `grep -rnE "(text\|bg\|border)-\[#" <chunk file>` returns zero.
- [ ] **Every file that uses a hook, event handler, or composes a Radix primitive carries `"use client"` at the top per §3d.** This is what lets the chunk drop into a Next.js App Router target without breaking the consumer's build.
- [ ] **Storybook and the deployed app render the chunk in the same font, from the same shared stylesheet (`packages/ui/src/styles.css`) per §13a.g and §14 rule 5.** If Storybook shows system sans while the app shows Inter (or the brand font), the chunk fails this gate until the font import and global resets are moved into the shared stylesheet.
- [ ] **Every shadcn primitive under `packages/ui/src/components/ui/` has a matching `.stories.tsx` file in the same folder, per §14 rule 6 and Phase 0 step 6.b2.** Grep-verifiable: the count of primitive source files must equal the count of primitive story files. A primitive without a story fails this gate, regardless of whether any domain component consumes it yet.
- [ ] **`@theme` in `packages/ui/src/styles.css` contains zero appearance-named palette tokens** (no `--color-gray-500`, `--color-orange-500`, etc.) per §7. Grep-verifiable: `grep -E "^\\s*--color-(gray\|orange\|blue\|red\|green\|yellow\|cyan\|slate\|stone\|zinc\|violet\|indigo\|amber\|pink\|rose\|teal\|sky\|emerald\|lime\|fuchsia\|purple\|neutral\|warm\|cool)-[0-9]+:" packages/ui/src/styles.css` returns zero.
- [ ] **The install-check harness (`apps/nextjs-install-check/`) builds green with this chunk included AND uses the target app's actual font stack, not Inter, per §3d and Phase 0 step 6.i.** If the chunk adds a new primitive or a new domain component, the harness is updated to render it and `pnpm --filter @kds/nextjs-install-check build` passes. The harness's `layout.tsx` imports the exact `next/font` variables from §15 item 14 (e.g. Montserrat / Merriweather / Marcellus / IBM Plex Mono) — a harness that defaults to Inter alone fails this gate and catches nothing.
- [ ] The chunk renders identically on the **deployed Vercel preview**, not just locally.

If any box is unchecked, the chunk is not done. No exceptions.

---

## 9. Operator Etiquette (How the Human Drives the Agents)

- **One agent, one job.** Never ask the Builder to verify or the Verifier to refactor.
- **Always pass the Figma node URL**, not a screenshot or a description, when handing work to the Figma Inspector or Builder. The agents must read the source of truth themselves.
- **Always re-verify after every fix.** Do not trust "I fixed it" — make the Verifier Agent screenshot again.
- **Never skip the chunk loop to save time.** Skipping is the #1 cause of drift and rework.
- **Never let an agent invent token names.** Token names come from Figma. If Figma has no variable for a value, the Architect Agent decides the name once, and it is reused everywhere.
- **Keep the Figma file open** in your own browser while you operate. You are the final eye.
- **When in doubt, split the chunk smaller.** Smaller chunks are always cheaper than rework.
- **If the agent asks to defer polish "for later," say no.** Per §5, polishing later is more expensive than polishing now.

---

## 10. The Feedback Loop, in One Picture

```
   ┌─────────────────┐
   │  Figma (truth)  │  ◄── opened in Chrome (signed in)
   └────────┬────────┘
            │  Claude Chrome extension
            ▼  (reads inspector panel)
   ┌─────────────────┐
   │ Figma Inspector │  → design manifest (tokens, styles, structure)
   └────────┬────────┘
            ▼
   ┌─────────────────┐
   │     Builder     │  → React component + Storybook story
   └────────┬────────┘
            ▼
   ┌─────────────────┐
   │  localhost +    │
   │   Storybook     │  ◄── the review surface (§2.4)
   └────────┬────────┘
            │  Claude Chrome extension
            ▼  (screenshots both tabs, compares)
   ┌─────────────────┐      diff != empty
   │    Verifier     │ ───────────────────┐
   └────────┬────────┘                    │
            │ diff == empty               │
            ▼                             │
   ┌─────────────────┐                    │
   │ Code Reviewer   │                    │
   └────────┬────────┘                    │
            ▼                             │
   ┌─────────────────┐                    │
   │     Tester      │                    │
   └────────┬────────┘                    │
            ▼                             │
        chunk done                        │
            │                             │
            └─────── back to Builder ◄────┘
```

---

## 11. Anti-Patterns (Do Not Do These)

- ❌ Asking one agent to "build the whole landing page."
- ❌ Skipping the Verifier because "it looks right to me."
- ❌ Hand-coding hex values instead of pulling Figma variables.
- ❌ Renaming Figma tokens to "nicer" names in code. Keep them 1:1.
- ❌ Verifying only on localhost and not on the Vercel preview.
- ❌ Letting the Builder write its own tests (use the Tester Agent — separation of concerns catches more bugs).
- ❌ Marking a chunk done with an open diff report, "we'll fix it later." You will not fix it later.
- ❌ Pinning to old library versions out of habit. Always latest compatible stable.
- ❌ **Using third-party icon libraries (`lucide-react`, `react-icons`, `heroicons`, `phosphor-icons`, etc.).** The Figma file's own icon library is the source of truth. See §3b. The only acceptable inline SVGs are *clearly-marked placeholders* (with `data-pending-asset="true"`) consolidated in a single icons module while the real assets are pending — and every such placeholder must be logged in the drift report.
- ❌ **Replacing logo / image assets with placeholder text or hand-rolled SVG approximations.** If you cannot export the real asset from Figma, render a clearly-styled placeholder card (so it is obviously "pending") and log the missing asset in the drift report (§13). Never silently substitute text or invent a vector approximation. See §3b for the exact-assets policy.
- ❌ **Inferring component children from the wrapper inspector alone.** Always drill into the leaf elements to read their colors, fills, and exact dimensions. The wrapper-level inspector only gives you layout, not paint.
- ❌ **Building a "showcase screen" that includes components from outside the target Figma frame.** Only include components that are direct children of the frame you were asked to build. It is very easy to drift here because the file's left-hand layers panel mixes top-level file frames with the children of the target frame.
- ❌ **"All chunks at low fidelity, then polish at the end."** This always costs more than per-chunk verification.
- ❌ **Trusting non-functional placeholders.** A `<button>` that does nothing, a `<div>` styled like a select, a checkbox that can't be toggled — these are not "good enough." Spec §17 requires every interactive element to actually be interactive, even on a static showcase screen.
- ❌ **Skipping the global font setup.** Loading the brand font in CSS the same day you ship the screen will reveal that every component's text was sized against the wrong font and needs re-tuning. Wire the font in step 0 of the scaffolding.
- ❌ **Reading the inspector at 11% canvas zoom.** The inspector returns the wrapper's layout but not the leaf children. Always zoom to 90%+ before drilling into elements, otherwise double-click selects the wrong child.
- ❌ **Refusing to capture both Figma and localhost in the same screenshot.** A "they look the same to me" claim without a literal side-by-side image is not verification. The Verifier must produce one image with both screens visible at the same scale and call out diffs in pixels, not feelings.
- ❌ **Eyeballed colors / spacing / font sizes.** Every hex value in the React code must come from a Figma variable read off a leaf element via the inspector. Every padding / gap value must be the literal number from the Figma layout panel. Every text size must come from the matching Figma text style. "It looks about right" is a regression.
- ❌ **Paraphrasing or "improving" Figma copy.** The text in the React component must be byte-for-byte identical to the text in the Figma frame. Don't change `Submitted 2 days ago` to `Submitted two days ago`, don't change `Bid amount` to `Total bid`, don't drop or add punctuation. The design team wrote the copy on purpose.

---

## 12. Quick Reference — The Loop in 7 Steps

1. **Inspect** the Figma frame in Chrome (via the Claude Chrome extension) → design manifest. Confirm chunk count by counting direct children of the target frame.
2. **Chunk** the screen into the smallest verifiable pieces.
3. **Build** one chunk. Use a real icon set, real images (or clearly-styled placeholders), and exact Figma tokens.
4. **Verify** with side-by-side Chrome screenshots (localhost vs. Figma) via the Claude Chrome extension. Drill into leaf elements for exact colors. Fix until diff is empty.
5. **Review** the code.
6. **Test** the chunk.
7. **Assemble** → re-verify → deploy preview → re-verify on preview → write the chunk into the drift report (§13) if anything is still off → next chunk.

Repeat until every screen is shipped to Vercel production.

---

## 13. Drift Report Template

Every project run must produce a `DRIFT_REPORT.md` at the repo root before hand-off. This is the single document that answers the client's question "where is the React build still drifting from Figma, and what do I have to do manually to close the gap?" (§2.3)

The template:

```markdown
# Drift Report — <project name> — <date>

## 1. Visual drift (per chunk)

For every chunk in the target frame, list the diffs that remain after the
Verifier loop has been run. If a chunk is fully clean, write "no drift".

| Chunk | Status | Remaining diff (one line) | Reason |
|---|---|---|---|
| SegmentedBar       | ⚠️ minor | hatched stripe gauge ~1px wider than Figma | inspector did not surface stripe rect; eyeballed |
| BidsTableCard      | ✅ clean | — | — |
| Chart              | ⚠️ minor | series fill opacity ~5% lower than Figma | inner polygon not selectable in view-only mode |
| ContractorHeader   | ❌ pending | logo is a placeholder, not a real image | Figma asset cannot be exported with view-only access |
| ...                | ... | ... | ... |

## 2. Manual cleanup still required

For every step of the build that an operator had to do by hand instead of an
agent automating it, list the step and what blocks automation.

| Step | What blocks automation |
|---|---|
| Exporting raster logos from Figma | view-only access; needs editor seat or asset bundle from design team |
| Setting Vercel env vars | each deploy still requires explicit human approval per §6 / §9 of spec |
| Choosing exact phase divider count for SegmentedBar | leaf elements are not surfaced individually in the view-only inspector |
| ... | ... |

## 3. External assets needed from the design team

| Asset | Needed for | Format |
|---|---|---|
| BrightBuild Renovations logo | BidsTableCard and ContractorHeader | SVG or PNG @2x |
| Custom icon library ("RC Custom Icon / ...") | every chunk that uses a custom icon | SVG sprite or per-icon SVG files |
| ... | ... | ... |

## 4. Sign-off

- [ ] Every "⚠️ minor" item above has been reviewed by the design team and either fixed or accepted.
- [ ] Every "❌ pending" item has been resolved (asset supplied + chunk re-verified).
- [ ] The drift report has been linked from the project README.
- [ ] The client has the production URL, Storybook URL, repo URL, and this report.
```

The drift report is the single most important artifact for the client. A "looks pretty close" verbal claim is **not** an acceptable substitute. If you cannot fill in the table honestly, the project is not done.

---

## 13a. Hard-won lessons from the Comparison Components run

These are concrete failure modes observed during the first build of this design system. Treat them as required reading for the next operator.

### a) Figma layers panel is virtualized and hides children
When a chunk has many descendants, Figma's left-hand layers panel only renders the children that are currently in the viewport. Scrolling the layers panel reveals more. **Always scroll the layers panel to confirm the child count of the target frame** before locking in a chunk plan. If the agent reports "13 chunks found" but Figma actually has 15, the missing two will be silently dropped from the build.

### b) The wrapper inspector lies about the paint
Selecting a frame and reading the right-hand inspector gives you the wrapper's layout (width, height, padding, gap, radius, border) and **only the wrapper's own fill**. It does not surface the colors, sizes, or text styles of the children inside. To get those, you must:

1. Double-click into the frame to enter it (Figma's "edit instance" mode), OR
2. Click the child directly in the canvas, OR
3. Press `Enter` after a single-click to step into the selection.

When you select multiple inner elements at once (Cmd+A inside the frame), the right-hand inspector shows the **union of colors used** across the selection — the fastest way to grab a complete palette for a chunk. Do this **once per chunk** at the start, then go drill specific elements only if the palette is ambiguous.

### c) Variant set wrappers have a fake dashed purple border
Figma component variant sets are drawn with a 1px dashed `#8A38F5` border. **This is not a real visual border on the component.** Always treat dashed-purple borders in screenshots as "this is a variant set wrapper" and ignore them when computing the actual component's chrome.

### d) Different chunks have different palettes
Don't assume the colors you read on chunk 1 apply to chunk 2. The Comparison Components frame uses different blues in different chunks (`#2563EB` blue-600 in some places, `#3B82F6` blue-500 in others) and different oranges (`#F97316` for the brand and selection, `#F59E0B` for the questions badge accent). Re-run the palette read for every chunk.

### e) Tailwind v4 in a monorepo needs `@source` to scan workspace packages — and `@source` must live in the same stylesheet as `@import "tailwindcss"`
If your design system lives in `packages/ui` and your screen lives in `apps/web`, Tailwind v4 will only scan the app's own source by default. Utility classes used inside the design-system package will be missing from the bundle and the components will render unstyled. You must add an explicit `@source` directive pointing at the ui package source.

**The non-obvious half of this rule:** Tailwind v4 only honors `@source` directives that live in the **same stylesheet** as `@import "tailwindcss"`. If the shared package stylesheet is the one that imports `tailwindcss` (which it should be, per §13a.g, so that Storybook and the app share a single stylesheet), then the `@source` directive must live in `packages/ui/src/styles.css` too, *not* in `apps/web/src/app.css`. Putting it in the wrong file looks correct on inspection, compiles without errors, and silently produces a CSS bundle missing every ui-package utility class. The Comparison Components build hit this exact failure and the CSS bundle shrank from 23 KB to 8.6 KB before the operator noticed the ui-package colors were missing.

Concretely, the canonical wiring is:

```css
/* packages/ui/src/styles.css — the ONE shared stylesheet */
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap");
@import "tailwindcss";

/* This directive MUST live in this file, not in the app's app.css. */
@source "./components/**/*.{ts,tsx}";

@theme { /* design tokens */ }

html, body, #root { /* global resets */ }
```

```css
/* apps/web/src/app.css — app-only chrome, nothing Tailwind-related */
html, body, #root {
  background: #444444;   /* assembled-screen background only */
  color: white;
}
```

```ts
// apps/web/src/main.tsx — load the shared stylesheet FIRST, then the app's own.
import "@kds/ui/styles.css";
import "./app.css";
```

The Architect Agent verifies this in step 0 of Phase 0 by running `pnpm build` and grepping the emitted CSS for a known ui-package color (e.g. `#F97316`). If the color is missing, the wiring is wrong — almost always because `@source` landed in the wrong file.

### f) The screen container width matters
A `w-fit` flex container will be as wide as its widest child. If chunk A is 1184px and chunk B is 1472px, the container is 1472 and chunk A looks left-aligned with empty space on the right. Decide up front whether chunks should be center-aligned in a fixed-width container or stretched, and stick to it. The Figma frame is 2969px wide; the showcase chunks themselves range from 928 to 1472. Pick a container width that accommodates the largest chunk without horizontal scroll on a 1440-wide laptop.

### g) Fonts must be loaded from chunk 1, not at the end — AND from the shared package stylesheet
Loading Inter (or the brand font) in step 0 of the scaffolding means every text size you tune in chunk 1 is correct. Loading it after chunk 13 means every text size you tuned was wrong because `ui-sans-serif` has different metrics, and now you have to re-tune everything.

There is a second, sneakier half to this rule: **the font must be loaded from `packages/ui/src/styles.css` (the shared package stylesheet), not from `apps/web/src/app.css` (the app-only stylesheet).** Storybook's `.storybook/preview.ts` imports the shared package stylesheet, and so does the app. If the font only lives in `app.css`, Storybook silently falls back to system sans and the "review surface" (§14) disagrees with the deployed Vercel app for no obvious reason. The design team opens Storybook, sees components in system sans, and reports visual drift that doesn't actually exist in production. This is exactly what happened in the Comparison Components run.

The same rule applies to global resets (`html, body, #root` margin/padding, `font-family`, `-webkit-font-smoothing`, `font-feature-settings`). They live in the shared stylesheet so every consumer, Storybook and the app alike, renders from one source of truth. The Architect Agent is responsible for wiring this in step 0 of scaffolding per §4.

Additional font-loading details worth getting right the first time:

- **Import order matters.** `@import url("https://fonts.googleapis.com/...")` must be the very first statement in the CSS file, before `@import "tailwindcss"` and before any rule blocks. Otherwise the build emits a `@import rules must precede all rules` warning and some bundlers drop the import entirely.
- **Self-hosting beats the Google Fonts CDN for production.** Ship WOFF2 files under `packages/ui/src/assets/fonts/` and load them via `@font-face`. This removes the runtime dependency on a third-party CDN, eliminates the `@import` order warning, and makes the font bundle reproducible.
- **Confirm the font family name against Figma text styles before you lock it in.** "Looks like Inter" is not the same as "is Inter." Ask the design team to open a text style in Figma and read the font family name off the right-hand inspector. If it's a brand sans that visually resembles Inter, the build is silently drifting until the real font files land.

### h) The Claude Chrome extension's screenshot tool sometimes lags behind scroll
After programmatically scrolling the page (`window.scrollTo` or `scroll_to` ref), the next `screenshot` call may capture the *previous* viewport position. Mitigation: after scroll, verify position via `javascript_tool` reading `window.scrollY` and the target element's `getBoundingClientRect()`, then retry the screenshot if the position is wrong. Don't trust a single screenshot to confirm a section is rendering — always cross-check with a DOM measurement.

### i) Figma view-only mode hides Dev Mode CSS export
Without an editor seat, `Shift+D` toggles Dev Mode but the CSS panel may be limited or empty. The fallback is selecting individual leaf elements and reading the Colors / Typography / Effects sections of the right-hand inspector. This is workable but slow. Budget +30% time per chunk if your operator only has view-only access.

### j) Figma REST API rate limits are real and unfriendly
The Figma REST API limits per token are tight (often <100 calls/hour) and the rate-limit window resets are not documented. If you blow the limit, you can be locked out for 15+ minutes. **Never call the API in a loop.** Batch by fetching the entire target frame's node tree in one `?ids=...&depth=N` call and parsing it locally. Cache the response to disk so a re-run does not re-hit the API.

### k) Hand-rolled and third-party icons always look wrong
Every time the agent has tried to hand-roll an `<svg>` for an icon (a star, a check, a chevron, a money bag), or substituted a generic library icon (lucide, react-icons, etc.) for the Figma glyph, the design team has caught it. The stroke widths are off, the corner radii differ, the terminal shapes are different, the bounding boxes don't match. **There is no shortcut.** The only acceptable source for an icon is the Figma file's own icon library, exported as SVG and checked into the repo. Until the assets land, use the consolidated `Icons.tsx` placeholder module described in §3b, with every component carrying `data-pending-asset="true"` for traceability.

### l) Asset extraction is the hardest manual step
Logos, photographs, custom illustrations, and the project's icon library cannot be reliably extracted from Figma via screenshots or the Chrome extension alone. The reliable paths are: (a) exported by the design team into a kickoff zip, (b) hand-exported by an operator with a Figma editor seat using `Cmd+Shift+C` (Copy as SVG) or `Right-click → Copy/Paste as → Copy as PNG`, or (c) downloaded via the Figma `/v1/images` endpoint with a usable token. Make this an explicit kickoff item in §15. Until the assets land, the build runs with placeholder icons (see §3b) that are clearly marked and logged in the drift report.

---

## 14. The Review Surface (Storybook) — operating notes

Per §2.4, Storybook is the canonical review surface for every component before it lands in a screen. To make Storybook actually useful for review:

1. **One story file per component.** The file lives next to the component (`Foo.tsx` + `Foo.stories.tsx`).
2. **One sub-story per visual variant.** If the Figma component has 5 variants, the story has 5 named sub-stories. Do not collapse variants into a single story with a `Controls` knob — reviewers should see all variants on one page without clicking.
3. **One sub-story per interactive state** that the design specifies (default, hover, focus, active, disabled, loading, error). Use Storybook's `parameters.pseudo` or interaction tests to force the state where needed.
4. **Background = the real Figma frame background.** If the screen uses `#444444`, the Storybook canvas background must match — otherwise reviewers compare a component on white-Storybook against a component on dark-Figma and see drift that does not exist.
5. **Storybook and the deployed app must load the exact same global stylesheet.** The font import, global resets, `@theme` tokens, and any base element styles all live in `packages/ui/src/styles.css`, and both `.storybook/preview.ts` and the app's entry point import from that one file. If the font or the resets only exist in `apps/web/src/app.css`, Storybook falls back to system sans and the review surface disagrees with the deployed Vercel app for no obvious reason. The Architect Agent wires this in step 0 of scaffolding. See §13a.g for the full "font parity" rationale.
6. **Every shadcn primitive from §3c has its own story file.** Independent of the domain components that compose on top of them, `packages/ui/src/components/ui/button.stories.tsx`, `select.stories.tsx`, `checkbox.stories.tsx`, etc. each render the primitive in every variant and state that Figma specifies. This makes the primitive layer itself reviewable in isolation, which is the whole point of §3c.
7. **Storybook must be deployable.** `pnpm build-storybook` must produce a static bundle that the Release Agent can ship to Vercel for the design team to review. This is what makes the review surface "shareable" rather than "I have to be on the dev's laptop."
8. **No Storybook entry = no sign-off.** A chunk whose component does not appear in Storybook fails §2.4 and cannot be marked done, even if it renders correctly inside the screen route.

---

## 14a. Interactive Elements Requirement

Even on a "showcase" screen whose only purpose is to demonstrate the components, every interactive element must be **actually** interactive — not a static placeholder. This is part of the Definition of Done (§8) and the Review Surface (§14).

Concretely:

- **Selects / dropdowns** must be real `<select>` elements with the full options list. If Figma shows "In-depth" as the value, the options list should include "In-depth", "Summary", "Detailed", etc. (use realistic values from the design or ask the design team).
- **Inputs** must be real `<input>` / `<textarea>` elements with `value` and `onChange` wired up via `useState`. They should accept keyboard input and visually update.
- **Checkboxes** must be real `<input type="checkbox">` with the correct default state from the Figma design (checked vs unchecked) and a visible checkmark when checked.
- **Star ratings** must be clickable buttons that update the rating on click. Hover should preview.
- **Collapsible sections / accordions** must actually open and close. Use `useState`, not CSS-only tricks (CSS-only collapse defeats keyboard accessibility).
- **Buttons** must have a hover state, a focus ring, and a disabled state if Figma defines one.
- **Tab focus order** must follow visual reading order. Use semantic HTML, not custom `tabIndex` values.

> **The rule:** if a Figma element has a click target, a value, or a visible state, the React version must respect all three. A button that does nothing is a regression from a `<div>`, because it lies to the keyboard.

This is non-negotiable because the showcase screen is the document the design team and the client use to validate the design system before it ships into the real app. If the showcase lies about how the components behave, the real-app integration will hit surprise bugs.

---

## 14b. Responsiveness Policy

The Comparison Components frame is a fixed 2969px-wide design. That does not mean the React build can be 2969px wide and call it done. Real apps render at many widths, and the design system must be honest about what it does at each.

Three responsive modes the operator must explicitly choose between for each chunk:

1. **Fixed-width** (chunk has a hard-coded `w-[N]px`).
   - Use when the chunk is meant for a single canvas size and never resizes (e.g. an embedded marketing widget).
   - Add a horizontal scroll wrapper at the screen level so the page never breaks below `N`px.

2. **Fluid** (chunk uses `w-full max-w-[N]px`).
   - Use when the chunk should stretch to its container up to a max.
   - Verify at 1440, 1280, 1024, 768, 414 viewports.

3. **Reflow** (chunk has its own breakpoints).
   - Use when the chunk has more than one Figma layout (desktop / tablet / mobile variants in the file).
   - Each Figma breakpoint becomes a Tailwind `sm:` / `md:` / `lg:` class block.

For the Comparison Components frame specifically: every chunk in this frame is fixed-width because the source is one wide desktop showcase. The screen-level container should be horizontally scrollable on viewports narrower than the widest chunk (1472px for the footer).

Document the chosen mode for every chunk in the drift report (§13).

---

## 15. What to Send the Team Alongside This Spec

When kicking off a project with this spec, the team lead should also share:

1. The **Figma file link** (with view access for everyone, **plus one editor seat for the operator** if at all possible — see §13a.i).
2. The list of **screens to build**, in priority order.
3. Any **brand/usage notes** that aren't captured in Figma (e.g. "logo must always link to home").
4. The **target Vercel project name** / org.
5. The **GitHub repo URL** (or a request to have the Architect Agent create one).
6. **Asset bundle (zip)** — **REQUIRED on day 1, not "send it later."** Per §3b, the build cannot use generic icon libraries or hand-rolled SVG approximations, so this bundle is the difference between a pixel-perfect ship and a pile of `data-pending-asset` placeholders. Bundle must contain:
   - **Every icon used in the design**, exported from Figma as SVG, at the exact dimensions used in the file. Naming convention: `kebab-case.svg` matching the Figma layer name. Recommended structure: `icons/<category>/<name>.svg`.
   - **All logos** at @1x and @2x PNG and SVG (vector if available).
   - **Photographic or illustration assets** used as backgrounds or decorative art (PNG / JPG / WebP at the resolutions used in the design).
   - **Any animated assets** (Lottie JSON, GIF, MP4) used in the design.
   - A `manifest.json` listing every asset with its Figma node ID so the Verifier can trace each file back to its source. Without this bundle the build will use clearly-styled placeholders that the drift report (§13) flags as "❌ pending."
7. **Brand fonts** (font family name + license + WOFF2 files if self-hosted, OR a Google Fonts CDN URL if using a public font). The operator wires this into global CSS in step 0 of scaffolding — see §13a.g.
8. **Figma text styles export** (manually copied table or a plugin export) so the type ramp can be wired 1:1 instead of eyeballed. At minimum: heading sizes, body sizes, label sizes, and the line-heights for each.
9. **Figma color variables export** (the file's TailwindCSS / Theme / Mode variable mappings) — **REQUIRED on day 1.** The export must list every color variable with its name and hex value. The operator maps these **into** the project's semantic token layer per §7: the Figma values populate `--color-primary`, `--color-muted`, `--color-accent`, etc. in the `@theme` block, based on the design intent of each Figma value. Do **not** mirror Figma appearance names (`--color-orange-500`, `--color-blue-700`) into the codebase; that's Figma-first and defeats the semantic layer. If the design team has already mapped their Figma variables to semantic roles (primary, secondary, etc.), match those names in the codebase 1:1.
10. **List of every interactive element with its expected behavior**: which buttons navigate where, which selects fetch what data, which checkboxes are pre-checked. The showcase screen does not need to wire real navigation but it must respect the right default state per §14a.
11. **Responsive breakpoints if any.** If the design has tablet / mobile variants, link them. If not, confirm the policy from §14b ("fixed-width with horizontal scroll").
12. **Figma REST API token** — **REQUIRED on day 1.** Mode D (the spec's default) needs a read-scope token for `https://api.figma.com/v1`. The token must have access to the project file. Hand it to the operator via a secure channel (1Password, Bitwarden, Vault, etc.) — **never** committed to the repo. The operator stores it in their local environment as `FIGMA_TOKEN` and uses it in `curl` calls and the MCP server config. If the design team cannot provide a token, the project must fall back to mode B (Chrome + MCP) or mode A (Chrome only) and that must be logged in the drift report. See §3a connection check step 3.
13. **Figma MCP server bootstrap** — **REQUIRED on day 1.** Confirm with the operator that `figma-developer-mcp` is installed and configured in their `~/.claude.json` under `mcpServers.figma`. If not, the operator runs `npx -y figma-developer-mcp --figma-api-key <token>` once to verify the binary works, then adds it to the Claude Code MCP config and restarts Claude Code. The Architect Agent's connection check (§3a step 2) confirms it. If the MCP server cannot be installed in the operator's environment, the project falls back to mode C (Chrome + REST) or mode A (Chrome only) and that must be logged in the drift report.
14. **Target application font stack** — **REQUIRED on day 1.** The install-check harness (§3d) only catches useful assumptions if it mirrors the target app's actual font setup. The team lead shares the exact `next/font` declarations the target app uses at its layout root (e.g. `Montserrat`, `Merriweather`, `Marcellus`, `IBM Plex Mono`) so the operator can reproduce them inside `apps/nextjs-install-check/src/app/layout.tsx`. Without this, the harness defaults to Inter and validates nothing about font drop-in.
15. **Target application repo reference** (read-only snippet is fine) — the target app's `package.json` or at least its `next`, `react`, `tailwindcss`, and any relevant UI/CSS dependency versions. Used to align the install-check harness with the target stack so peer-dep mismatches surface during Phase 2 §6, not at real hand-off.

---

## 16. Deployment (Vercel)

- The Release Agent owns Vercel. The operator does **not** push manually.
- **The Release Agent must always ask the operator for explicit permission before running any Vercel deployment** — preview or production. No deploy is allowed without a clear "yes" from the human in the loop. This applies every single time, even for routine preview builds.
- Every screen completion produces a **preview** deployment (after permission is granted). The Verifier always re-checks against the preview URL via the Claude Chrome extension, because build-time CSS/asset transforms can introduce drift that doesn't show on `localhost`.
- The final **production** deployment only happens after:
  - Every screen is verified on its preview deployment.
  - All tests pass in CI.
  - The Code Reviewer Agent has signed off on the full project.
  - The Drift Report (§13) is committed.
- The production URL is the official deliverable.

---

## 16a. Versioning & Release Discipline

For a design system consumed by a single app inside the same monorepo (the default setup for projects built from this spec), **the commit SHA is the version**. `@kds/ui` is referenced as `workspace:*` and ships alongside the app in the same commit. No npm publish, no registry, no scoped packages, no CI publish tokens.

The moment a second consumer repo appears, or the design team starts asking "what version are we on?", the project adopts **changesets** in no-publish mode. This gives the team a changelog and a clean tag history without the overhead of publishing to a registry.

### Setup (one-time)

1. Install: `pnpm add -Dw @changesets/cli && pnpm changeset init`.
2. Configure `.changeset/config.json` with `"access": "restricted"`, `"baseBranch": "main"`, and **no** publish target. Leave `"privatePackages": { "version": true, "tag": true }` so the internal `@kds/ui` package gets versioned without being published.
3. Add a short contributor note in the repo README explaining how to add a changeset (see below).
4. Do **not** configure an npm or GitHub Packages registry unless the operator explicitly asks for one. The whole point is to skip that overhead.

### Per-PR workflow

1. Every PR that changes a component, a design token, a public API, or a Storybook story adds a changeset file via `pnpm changeset`.
2. The CLI prompts for a semver bump (`patch`, `minor`, or `major`) and a one-or-two-sentence summary of the change. The summary ends up in `CHANGELOG.md`, so write it for a human reader, not for `git log`.
3. The changeset file (`.changeset/<random-name>.md`) is committed alongside the code change.
4. PRs that change documentation, refactor internals, or fix CI do **not** need a changeset. Use `pnpm changeset --empty` if the repo's CI enforces "every PR has a changeset."

### Release workflow

1. When the team wants to cut a release, run `pnpm changeset version`. This consumes every pending changeset, writes `CHANGELOG.md`, bumps `packages/ui/package.json` and `apps/web/package.json` as appropriate, and deletes the consumed changesets.
2. Commit the result as `chore: release v<version>`.
3. Tag the commit: `git tag v<version> && git push --tags`.
4. Create a GitHub Release from the tag. Paste the relevant `CHANGELOG.md` section as the release body.
5. Optional: attach the static Storybook build (`pnpm build-storybook`) as a release asset so the design team can download a snapshot of the review surface at that version.

### What this gives the team

- A single source of truth for "what changed between v1.2.0 and v1.3.0."
- An automated `CHANGELOG.md` with no hand-maintained edits.
- A clean tag history on GitHub without any npm publish overhead.
- The option to flip the publish switch later if the team ever wants npm, GitHub Packages, or JSR. Zero migration needed, just add a publish target to `.changeset/config.json` and run `pnpm changeset publish`.

### What is forbidden

- ❌ **Hand-maintained `CHANGELOG.md` entries.** Use changesets or don't have a changelog. A hand-maintained changelog drifts within two weeks.
- ❌ **Version bumps in `package.json` without a matching changeset.** The changeset is the canonical record of intent.
- ❌ **Force-pushing over tags** or rewriting published tag history. Tags are immutable once pushed.
- ❌ **Publishing to npm without written operator approval.** Per §16, every outbound deploy requires explicit permission. Publishing a package to a public registry is an outbound deploy and falls under the same rule.

Versioning is **not required to ship the first build**. The first build can live entirely on `workspace:*` references with no tags at all. Versioning becomes mandatory the moment the design system is shared outside the monorepo, or the moment the design team needs to point at a specific version. The Architect Agent flags this as a follow-up in the drift report for the operator to action when the trigger condition hits.

---

## 17. Code Quality Bar

The Code Reviewer Agent enforces these rules. A chunk that fails any rule is rejected and sent back to the Builder. There are no warnings — only pass or fail.

### A. Type safety
- **No `any`** anywhere in production code. If a third-party library forces `any`, wrap it in a typed adapter at the boundary.
- **No `as` casts** that bypass the type system. Use type predicates or refine at the source.
- **Every exported component has an exported props interface** with one prop per design intent. No "options bags."
- **`pnpm typecheck` passes with zero errors** on every commit.
- **No `@ts-ignore`, `@ts-nocheck`, or `@ts-expect-error`** without an inline comment explaining why and a linked issue.

### B. Reusability
- **One concept per file.** If the file has two unrelated components, split it.
- **One folder per component.** Folder name in `kebab-case`, file name in `PascalCase`. Co-locate the component, its story, its test, and its types.
- **Props are the only customization surface.** No "configure via global module" hacks. No reaching into internals via class names from outside.
- **Composition over inheritance.** No HOCs unless absolutely necessary. Render props or hooks instead.
- **Slots and children are documented.** If the component takes `children`, the JSDoc says what shape of children is expected.
- **No `forwardRef` unless the component genuinely needs to expose a ref.** Don't wrap everything just in case.
- **Token references, not hard-coded hex values.** Per §3b, every color comes from `@theme` CSS variables or Tailwind classes. The only inline hex values allowed are values that came directly from the Figma inspector and are commented as such.
- **Every interactive element composes on a shadcn primitive from §3c.** No hand-rolled `<select>`, `<input type="checkbox">`, `<button className="...">`, custom dialog wrappers, or custom dropdown menus in the domain components. Import from `packages/ui/src/components/ui/*` and style via the primitive's `cva` variants. The Reviewer greps the chunk's imports to confirm this.
- **Extract shared helpers the second time a pattern appears.** If two domain components render the same `<icon /> <text />` row, pull an `IconText` helper. If two components render a 5-star rating, pull a `StarRating` helper. If two components use the same blue bold section heading, pull a `SectionTitle` helper. Small shared components live in their own folder under `packages/ui/src/components/<kebab-case>/`, get their own Storybook story, and are exported from the barrel in `packages/ui/src/index.ts`. "Copy-paste once is fine, copy-paste twice means extract" is the rule. The Comparison Components build shipped with four such shared helpers (`StarRating`, `IconText`, `SectionTitle`, `BrightBuildLogo`) that each replaced 2+ duplicated implementations and shrank domain components by 30–50%.
- **No inline SVG icon definitions inside domain components.** Every glyph routes through `packages/ui/src/components/icons/Icons.tsx`. If a chunk needs a glyph that is not in `Icons.tsx`, the operator adds it there (as a placeholder with `data-pending-asset="true"` until the Figma export lands) rather than inlining an `<svg>` blob in the chunk file. Duplicated inline `<svg>` definitions across multiple chunks are a hard-reject at review. The Comparison Components build rejected a `ContractorHeader` that defined its own `StarIcon` and `MoreIcon` when those glyphs already existed in `Icons.tsx`; every such duplication is the same mistake.
- **No inline logo / raster placeholder definitions inside domain components.** A 50-line hand-crafted SVG for a pending contractor logo lives in `packages/ui/src/components/placeholder-logo/<Name>Logo.tsx` with `data-pending-asset="true"`, not inside the consuming domain component. This is the same "extract on second use" rule applied to logos.
- **File length cap (reuse-enforcing).** A domain component file over 250 lines is almost always hiding an extraction opportunity. The Reviewer checks the file length and, if it is over 250 lines, identifies at least one inline helper or pattern that should be extracted before accepting the chunk. The hard cap from §17 D is still 300 lines.
- **Fonts and global resets live in the shared package stylesheet**, not the app-only stylesheet. Per §13a.g, the `@import` for the brand font and all `html / body / #root` resets live in `packages/ui/src/styles.css`. If the chunk introduces any new global style, it goes in the shared file.

### C. Test coverage
- **One Vitest file per component**, named `<Component>.test.tsx`, in the same folder as the component.
- **Coverage targets** (the Tester Agent must hit all of these for every component):
  - Rendering with default props
  - Rendering with every variant prop value
  - Rendering with every interactive state (default, hover, focus, active, disabled, loading, error) where applicable
  - Every callback prop is invoked with the expected argument
  - Accessibility: every interactive element is reachable by keyboard, every image has `alt`, every label is wired to its input
- **No snapshot tests as the only test for a component.** Snapshots can supplement but not replace behavior tests.
- **Storybook play functions** for any chunk with non-trivial interactions (open/close, multi-step input, drag).
- **`pnpm test` passes with zero failures and zero skipped tests** before a chunk is marked done.

### D. Clean code
- **No dead code.** No commented-out blocks, no `// TODO: remove this`, no unused imports, no unused exports.
- **No `console.log` / `console.warn` / `console.error`** in committed code. Logging belongs in a real logger if needed.
- **No `// TODO` markers without a linked issue or drift report row.** A TODO without an owner is a bug.
- **Every exported component has a JSDoc block** that includes (a) a one-sentence purpose, (b) the Figma node ID it mirrors, and (c) any non-obvious props.
- **File length cap: 300 lines.** Files over 300 lines must be split.
- **Function length cap: 60 lines.** Functions over 60 lines must be decomposed.
- **No magic numbers.** Numeric constants must be named or sourced from the design tokens.

### E. Accessibility (WCAG 2.1 AA baseline)
- **Every interactive element is a real semantic element** (`<button>`, `<a>`, `<input>`, `<select>`, `<textarea>`). No `<div onClick>`.
- **Every image has alt text** describing the image, or `alt=""` if decorative.
- **Every form control has a label** wired via `htmlFor` / `id`.
- **Color contrast** for text on background meets AA (4.5:1 for body, 3:1 for large text). The Verifier runs an axe-core audit.
- **Keyboard order** matches visual order. No custom `tabIndex` other than `0` or `-1`.
- **Focus rings are visible.** Don't `outline: none` without replacing it.
- **`aria-*` attributes** only where the semantics cannot be expressed with HTML.

### F. The Reviewer's checklist (must produce as artifact)

The Code Reviewer Agent must produce this checklist as a written artifact for every chunk before it can hand off to the Tester:

```markdown
## Code review — <chunk name> — <date>

### A. Type safety
- [ ] No `any` in source
- [ ] No `as` casts
- [ ] Exported props interface present
- [ ] `pnpm typecheck` passes
- [ ] No suppression directives

### B. Reusability
- [ ] One concept per file
- [ ] Co-located story + test + types
- [ ] All customization via props
- [ ] No HOCs / no unnecessary `forwardRef`
- [ ] Token references, no eyeballed hex
- [ ] Every interactive element composes on a §3c shadcn primitive (grep-verified: imports come from `packages/ui/src/components/ui/*`, not raw HTML)
- [ ] Fonts and global resets live in `packages/ui/src/styles.css`, not `apps/web/src/app.css` (§13a.g)
- [ ] Storybook and the dev server render the chunk in the same font (visual-confirmed in two browser tabs)
- [ ] Tailwind `@source` directive lives in the same stylesheet as `@import "tailwindcss"` (§13a.e). Grep-verified: the built CSS contains at least one known ui-package color (e.g. `grep -c "#F97316" apps/web/dist/assets/index-*.css` returns > 0).
- [ ] **Zero `lucide-react` imports anywhere in the monorepo** (§3c). Grep-verified: `grep -r "from ['\"]lucide-react['\"]" packages apps` returns zero matches. Same for every other third-party icon library (`react-icons`, `heroicons`, `phosphor-icons`, `tabler-icons`, etc.). Every icon routes through `packages/ui/src/components/icons/Icons.tsx`.
- [ ] `packages/ui/components.json` does **not** contain an `iconLibrary` key (so future `shadcn add` calls force the manual swap per §3c).
- [ ] **Zero inline hex values** in any component, story, or screen file. Grep-verified: `grep -rnE "(text\|bg\|border\|fill\|stroke)-\[#" packages/ui/src apps/web/src` returns zero. All colors reference semantic tokens from §7.
- [ ] **Every file that uses a hook or composes a Radix primitive carries `"use client"`** at the top (§3d). Required for Next.js App Router compatibility.
- [ ] **`pnpm --filter @kds/nextjs-install-check build` passes** (§3d). If the chunk changed the primitive surface or the exported component list, the install-check harness was updated and rebuilt.
- [ ] **Every shadcn primitive has a matching Storybook story** (§14 rule 6 + Phase 0 step 6.b2). Grep-verified: `ls packages/ui/src/components/ui/*.tsx \| grep -v '\\.stories\\.' \| grep -v '\\.test\\.' \| wc -l` equals `ls packages/ui/src/components/ui/*.stories.tsx \| wc -l`. Mismatch = primitive without a story = reject.
- [ ] **`@theme` has zero appearance-named palette tokens** (§7). Grep-verified: `grep -E "^\\s*--color-(gray\|orange\|blue\|red\|green\|yellow\|cyan\|slate\|stone\|zinc\|violet\|indigo\|amber\|pink\|rose\|teal\|sky\|emerald\|lime\|fuchsia\|purple\|neutral\|warm\|cool)-[0-9]+:" packages/ui/src/styles.css` returns zero.
- [ ] **Install-check harness uses the target app's actual font stack, not Inter-only** (§3d + Phase 0 step 6.i). Grep-verified: `apps/nextjs-install-check/src/app/layout.tsx` imports at least one of the `next/font` families listed in §15 item 14. A harness whose only imported font is `Inter` fails this check unless the target app actually uses Inter (confirmed with the team lead).

### C. Test coverage
- [ ] Test file present
- [ ] Default render covered
- [ ] Every variant covered
- [ ] Every interactive state covered
- [ ] Every callback prop covered
- [ ] `pnpm test` passes

### D. Clean code
- [ ] No dead code / commented blocks
- [ ] No `console.*`
- [ ] No orphan TODOs
- [ ] JSDoc with Figma node ID
- [ ] File <300 lines, functions <60 lines
- [ ] No magic numbers

### E. Accessibility
- [ ] Semantic HTML
- [ ] Alt text / labels
- [ ] AA contrast
- [ ] Keyboard order correct
- [ ] Visible focus rings
```

If any box is unchecked, the Reviewer rejects the chunk and the Builder fixes it. There is no "we'll come back to this" — see §11.

---

## 18. Per-chunk Acceptance Gates (the §2 criteria as a workflow checkpoint)

The four client acceptance criteria from §2 are not one-time end-of-project checks. They are **per-chunk gates** that the Code Reviewer enforces before a chunk can be marked done.

For every chunk, the operator (or Reviewer) confirms:

| Gate | §2 reference | Per-chunk check |
|---|---|---|
| **Gate A — Full loop clean** | §2.1 | The chunk has been through all 6 steps of §6a's loop. The Verifier's diff report is empty (or all remaining diffs are accepted and logged in the drift report). No `// TODO: polish later` in the code. No skipped steps. |
| **Gate B — Spec usable** | §2.2 | `pnpm install`, `pnpm dev`, `pnpm storybook`, `pnpm test`, `pnpm typecheck`, `pnpm build` all still work after this chunk's changes. The token map (§7) in the README has any new tokens this chunk introduced. |
| **Gate C — Drift documented** | §2.3 | A row for this chunk has been added to `DRIFT_REPORT.md` §1. If the chunk is clean, the row says "no drift." If anything is off, the row lists the diff and the reason. Any external asset the chunk needed but didn't get is in §3 of the drift report. |
| **Gate D — Review surface live** | §2.4 | The chunk has a Storybook story with one sub-story per visual variant and per interactive state. Storybook builds successfully (`pnpm build-storybook`). |

A chunk that does not pass all 4 gates is not done. The Reviewer does not pass it to the Tester. This is the per-chunk enforcement of the §2 client acceptance criteria.

### Project-end acceptance gates (the same 4 criteria, applied to the whole screen)

At project hand-off, the same 4 criteria are re-checked at the screen level:

- **Gate A** — every chunk has its row in the drift report and every row is either "clean" or has an accepted diff. There is no chunk in "in-progress" state.
- **Gate B** — a brand-new clone of the repo runs `pnpm install && pnpm dev` and shows the assembled screen. A new operator can read this spec and produce a second screen without asking questions.
- **Gate C** — the drift report is committed, the README links it, and every external asset needed is listed.
- **Gate D** — Storybook is deployable. The static bundle builds. Every component has a story.

If all 4 gates pass at the screen level, the project is shippable. If any fail, the project is not done — back to the loop.

---

## 19. Migrating an existing project to this spec

This section is for teams that already have a repo built against an **earlier version** of this spec and want to bring it up to the current rules without re-scaffolding from scratch. Phase 0 (§6) assumes you are starting fresh; this section is the retrofit path.

You do **not** need to delete your repo, re-scaffold, or re-build any completed chunks. The migration is a series of targeted file changes that can be applied incrementally, tested after each one, and shipped independently.

### 19.1 Confirm the symptoms

Run this quick audit on the existing repo to see which fixes apply to you. If any of the checks fail, the matching step below needs to run.

| Check | Command | Fail condition |
|---|---|---|
| a. Font parity | Open `pnpm dev` and `pnpm storybook` in two browser tabs. Compare the rendered font of any component with visible text. | Storybook shows system sans while the app shows Inter (or the brand font). |
| b. `@source` wiring | `pnpm build && grep -c "#F97316" apps/web/dist/assets/index-*.css` (or any other known ui-package brand color). | Returns `0`. |
| c. shadcn primitive layer | `ls packages/ui/src/components/ui 2>/dev/null` | Directory does not exist, or exists but has fewer than the §3c baseline primitives. |
| d. Hand-rolled interactive elements | `grep -rn "input type=\"checkbox\"\\|<select" packages/ui/src/components --exclude-dir=ui` | Any matches outside `packages/ui/src/components/ui/`. |
| e. `lucide-react` in the tree | `grep -rn "from ['\"]lucide-react['\"]" packages apps` | Any matches. |
| f. Duplicated inline icon or logo SVGs | `grep -rn "<svg " packages/ui/src/components --exclude-dir=icons --exclude-dir=ui --exclude-dir=chart --exclude-dir=segmented-bar` | Any matches outside the allowlisted folders. |
| g. Changesets | `ls .changeset/config.json 2>/dev/null` | File does not exist. |
| **h. Semantic token layer (Phase 2)** | `grep -E "^\\s*--color-(background\|foreground\|primary\|muted\|accent\|border)" packages/ui/src/styles.css` | Any of the six listed tokens is missing from the `@theme` block in `styles.css`. |
| **i. Inline hex in components (Phase 2)** | `grep -rnE "(text\|bg\|border\|fill\|stroke\|ring)-\[#" packages/ui/src apps/web/src` | Any matches. Every color must reference a semantic token, not a raw hex. |
| **j. `"use client"` directives (Phase 2)** | `grep -L "use client" packages/ui/src/components/ui/*.tsx \| grep -v stories \| grep -v -E "(card\|badge\|input)\.tsx"` | Any of the Radix-composing primitives (button, select, checkbox, collapsible, label, separator, switch, dropdown-menu) is missing the directive at the top. |
| **k. Font decoupled from Inter (Phase 2)** | `grep "font-sans-override" packages/ui/src/styles.css` | No match — the `--font-sans` token does not defer to `--font-sans-override`, so consuming apps cannot override the font stack. |
| **l. Install-check harness (Phase 2)** | `ls apps/nextjs-install-check 2>/dev/null` | Directory does not exist. The consuming-app install path is unvalidated. |
| **m. `INSTALL.md` at repo root (Phase 2)** | `ls INSTALL.md 2>/dev/null` | File does not exist. The consuming application's team has no step-by-step guide for dropping `@kds/ui` into their app. |
| **n. One Storybook story per primitive** | Count non-test, non-story `.tsx` files under `packages/ui/src/components/ui/` and compare to the count of `*.stories.tsx` files in the same folder | Counts differ. A primitive without a story defeats §14 rule 6 and leaves the **Primitives/** section of Storybook missing entries. |
| **o. Install-check harness uses target app font stack** | `grep -E "Montserrat\\|Merriweather\\|Marcellus\\|IBM_Plex_Mono\\|<target app's actual fonts>" apps/nextjs-install-check/src/app/layout.tsx` | No match — harness defaults to Inter or another generic font, which validates nothing about real drop-in. |
| **p. No appearance-named palette tokens in `@theme`** | `grep -E "^\\s*--color-(gray\|orange\|blue\|red\|green\|yellow\|cyan\|slate\|stone\|zinc\|violet\|indigo\|amber\|pink\|rose\|teal\|sky\|emerald\|lime\|fuchsia\|purple\|neutral\|warm\|cool)-[0-9]+:" packages/ui/src/styles.css` | Any match. Palette-named tokens in `@theme` violate §7's semantic-first rule even if no component consumes them. |

Write down which checks failed. Each failed check maps to exactly one step below.

### 19.2 Migration steps (apply only the ones whose check failed)

Run these in order — the order matters because later steps build on earlier ones. After each step, run `pnpm typecheck && pnpm test && pnpm build` and confirm the repo is still green before moving to the next. If a step breaks the build, fix it before continuing rather than stacking more changes on top of a broken tree.

#### Step 1 — Font parity (if check 19.1.a failed)

Goal: both Storybook and the deployed app load the brand font from one shared stylesheet.

1. Open `packages/ui/src/styles.css`. Move the `@import url("https://fonts.googleapis.com/...")` line (or your brand-font `@font-face` block) to the **very top** of the file, before `@import "tailwindcss"`. Also move the global `html, body, #root { font-family: ...; ... }` reset block into this file.
2. Open `apps/web/src/app.css`. Remove the `@import url(...)` for the font and remove the `font-family` / `-webkit-font-smoothing` / `font-feature-settings` lines from the global resets. Leave app-only chrome (screen background color, etc.).
3. Open `apps/web/src/main.tsx`. Confirm it imports `@kds/ui/styles.css` **before** `./app.css`. If not, reorder the imports.
4. Open `packages/ui/.storybook/preview.ts`. Confirm it imports `../src/styles.css`. If not, add the import.
5. Re-run `pnpm dev` and `pnpm storybook` in two browser tabs. The rendered font must match.

See §13a.g for the full rationale.

#### Step 2 — Tailwind `@source` wiring (if check 19.1.b failed)

Goal: Tailwind v4 scans the ui package source files so every utility class used in the design system ends up in the CSS bundle.

1. Open `packages/ui/src/styles.css`. Add `@source "./components/**/*.{ts,tsx}";` immediately after `@import "tailwindcss";` (and after the font import).
2. Open `apps/web/src/app.css`. Remove any existing `@source` directive — it will not be honored there because Tailwind v4 only reads `@source` from the stylesheet that contains `@import "tailwindcss"`.
3. Run `pnpm build && grep -c "#F97316" apps/web/dist/assets/index-*.css` (use any known ui-package brand color). The count must be > 0. If it is `0`, the directive is still in the wrong place — see §13a.e for the full explanation.

#### Step 3 — Install the shadcn primitive layer (if check 19.1.c failed)

Goal: create `packages/ui/src/components/ui/` with the §3c baseline primitive set.

1. Commit `packages/ui/components.json` with the exact structure shown in §3c Path A. **Do not include the `iconLibrary` key.**
2. Install the Radix peer deps and `class-variance-authority` in the ui package:

   ```bash
   pnpm --filter @kds/ui add class-variance-authority \
     @radix-ui/react-slot \
     @radix-ui/react-select \
     @radix-ui/react-checkbox \
     @radix-ui/react-collapsible \
     @radix-ui/react-label \
     @radix-ui/react-separator \
     @radix-ui/react-dialog
   ```

   Add more `@radix-ui/react-*` packages as the baseline set grows.
3. Generate the baseline primitives using §3c's two-path procedure. Try Path A first (`npx shadcn@latest add <name> --yes --overwrite`). If the CLI hangs or errors, switch to Path B (hand-author from `https://ui.shadcn.com/docs/components/<name>`). Do both paths agnostically — they produce equivalent files.
4. For **every** generated file, run the post-`shadcn add` cleanup from §3c: swap every `lucide-react` import for an import from `packages/ui/src/components/icons/Icons.tsx`. Do not skip this — if you leave lucide imports in, Step 5 will not catch them automatically.
5. Add `packages/ui/src/components/ui/index.ts` that re-exports every primitive, and wire it into `packages/ui/src/index.ts`.
6. Add one `*.stories.tsx` per primitive under `packages/ui/src/components/ui/`. This is required by §14 rule 6 before the Reviewer can accept any chunk that composes on the primitive.
7. Run `pnpm typecheck && pnpm test && pnpm build-storybook`. Fix any errors before Step 4.

#### Step 4 — Rewire hand-rolled interactive elements onto the primitives (if check 19.1.d failed)

Goal: every domain component in the repo routes its interactive elements through `packages/ui/src/components/ui/*` instead of raw HTML.

Do this **one domain component at a time**. Do not try to rewire everything in one commit.

1. Pick the simplest domain component that has a hand-rolled interactive element (usually the footer or a button helper).
2. Replace the raw `<button className="...">`, `<select>`, `<input type="checkbox">`, etc. with the matching shadcn primitive (`Button`, `Select`, `Checkbox`, etc.).
3. Pass the styling through the primitive's `cva` variants or via the `className` prop using the same tokens that were on the raw element.
4. Run `pnpm typecheck && pnpm test` and confirm no regressions.
5. Open the component's Storybook story. Confirm it still renders all its variants and states.
6. Commit the rewire as a small focused change.
7. Pick the next domain component and repeat. Expect to do one component per commit. Typical order from easiest to hardest: `Footer` → `PageFilters` → `BidsTableCard` → `BlockContainer` → `ContractorHeader`.

After every component is rewired, re-run check 19.1.d. It must return zero matches.

#### Step 5 — Remove `lucide-react` entirely (if check 19.1.e failed)

Goal: zero `lucide-react` imports anywhere in the monorepo.

1. Run `grep -rn "from ['\"]lucide-react['\"]" packages apps` and list every file that still imports from lucide.
2. For each listed file, replace every lucide icon with the matching icon from `packages/ui/src/components/icons/Icons.tsx`. If the matching icon does not exist yet in `Icons.tsx`, add it there (as a placeholder with `data-pending-asset="true"` until the Figma export lands).
3. Uninstall the dependency: `pnpm --filter @kds/ui remove lucide-react` (and from any other package that has it).
4. Confirm `grep -rn "from ['\"]lucide-react['\"]" packages apps` returns zero matches.
5. Confirm `lucide-react` is absent from every `package.json` in the monorepo.
6. Run `pnpm typecheck && pnpm test && pnpm build`. All green.

See §3c "lucide-react is forbidden — everywhere" for the full rule.

#### Step 6 — Extract shared helpers for duplicated patterns (if check 19.1.f failed)

Goal: eliminate inline icon and logo SVGs, and consolidate repeated patterns into reusable components.

1. Run check 19.1.f and list every domain component that has an inline `<svg>` block.
2. For each inline SVG: if the glyph already exists in `packages/ui/src/components/icons/Icons.tsx`, replace the inline block with an import from `Icons.tsx`. If it doesn't exist, add it there first (placeholder with `data-pending-asset="true"`), then import it.
3. Look for patterns that appear in more than one domain component. The usual suspects are: 5-star ratings (read-only + interactive), `<icon /> <text />` rows, blue bold section titles, raster logo placeholders. Extract each into its own folder under `packages/ui/src/components/<kebab-case>/` with one file, one story, and one export from `packages/ui/src/index.ts`.
4. Refactor the consumers of each duplicated pattern to import from the new shared helper. Do one pattern at a time so diffs stay reviewable.
5. Re-run check 19.1.f. It must return zero matches outside the allowlisted folders.

See §17 B's "extract shared helpers the second time a pattern appears" rule for the full policy.

#### Step 7 — Install changesets (if check 19.1.g failed)

Goal: a `.changeset/config.json` file exists, configured for no-publish mode.

1. Run `pnpm add -Dw @changesets/cli && pnpm changeset init`.
2. Edit `.changeset/config.json` to add `"privatePackages": { "version": true, "tag": true }` and confirm there is no `publish` target. See §16a for the exact structure.
3. Add two root `package.json` scripts: `"changeset": "changeset"` and `"changeset:version": "changeset version"`.
4. Run `pnpm changeset --empty` once to confirm the CLI works end to end.

#### Step 8 — Migrate to the semantic token layer (if check 19.1.h or 19.1.i failed)

Goal: every color, border, and background in the subset references a semantic token, not a raw hex or a Figma palette name. This is the Phase 2 adjustment the CTO asked for on the first pass review. See §7 for the full strategy.

1. Open `packages/ui/src/styles.css`. In the `@theme` block, add the shadcn-standard semantic tokens from §7. At minimum: `--color-background`, `--color-foreground`, `--color-card`, `--color-card-foreground`, `--color-primary`, `--color-primary-foreground`, `--color-secondary`, `--color-secondary-foreground`, `--color-muted`, `--color-muted-foreground`, `--color-accent`, `--color-accent-foreground`, `--color-destructive`, `--color-destructive-foreground`, `--color-border`, `--color-input`, `--color-ring`. Populate each one with the Figma value that represents that semantic role today.
2. If the project has state colors (success, warning, pending, etc.) or domain-specific surfaces (accent-subtle, comparison-frame-bg, etc.), add them next to the core set. Name them by intent, not by appearance.
3. Run the grep audit from check 19.1.i: `grep -rnE "(text|bg|border|fill|stroke|ring)-\[#" packages/ui/src apps/web/src`. For every match, replace the inline hex with the matching semantic Tailwind utility (`bg-primary`, `text-foreground`, `border-border`, etc.). If no token maps cleanly, go back to step 1 and add one — never inline a new hex.
4. Repeat the grep until it returns zero matches.
5. Confirm `pnpm build && grep -c "#F97316" apps/web/dist/assets/index-*.css` returns > 0. If it does, the tokens resolved correctly at build time.

#### Step 9 — Add `"use client"` directives (if check 19.1.j failed)

Goal: every file that uses a React hook or composes a Radix primitive carries `"use client"` so the components render in a Next.js App Router Server Component target without the consumer's build failing. This is the single most common install-path bug on Next.js targets. See §3d.

1. Add `"use client";` as the first line (above all imports) of every file under `packages/ui/src/components/ui/**` that imports from `@radix-ui/react-*` (button, select, checkbox, collapsible, label, separator, switch, dropdown-menu). Pure helper primitives without Radix (card, badge, input) do not need the directive.
2. Add `"use client";` to every domain component under `packages/ui/src/components/` that uses `useState`, `useId`, `useRef`, `useEffect`, `useCallback`, `useMemo`, `useReducer`, or an event handler (`onClick`, `onChange`, etc.).
3. Run `pnpm typecheck` to confirm the directive placement didn't break any imports.

#### Step 10 — Decouple font-family from Inter (if check 19.1.k failed)

Goal: the ui package's `--font-sans` token defers to a `--font-sans-override` CSS variable so a consuming Next.js app can override the font stack at its layout root without touching any component. See §7.

1. In `packages/ui/src/styles.css`, change the `--font-sans` declaration in `@theme` to: `--font-sans: var(--font-sans-override, "Inter", ui-sans-serif, system-ui, -apple-system, sans-serif);`.
2. Confirm `html, body, #root` in the same file uses `font-family: var(--font-sans);` rather than a hard-coded family.
3. Open `pnpm storybook` and confirm the reference font is still Inter (the fallback in the `var()` chain).

#### Step 11 — Build the install-check harness (if check 19.1.l failed)

Goal: a second workspace app, `apps/nextjs-install-check/`, that proves the design system drops into a Next.js target with zero config mirroring. See §3d for what the harness must prove.

1. Create `apps/nextjs-install-check/` as a minimal Next.js 15 App Router project. Its `package.json` depends on `"@kds/ui": "workspace:*"`.
2. Mirror the target app's font setup: declare `next/font` variables for whatever fonts the target app uses (for the reference project: Montserrat, Merriweather, Marcellus, IBM Plex Mono) and apply them to `body` className at the layout root.
3. In `src/app/layout.tsx`, import the stylesheets in this exact order: `@kds/ui/styles.css` first, `./globals.css` second.
4. In `src/app/globals.css`, override the design system's font fallback: `:root { --font-sans-override: var(--font-montserrat), var(--font-merriweather), system-ui, sans-serif; }`.
5. In `src/app/page.tsx`, render a representative subset: at least one atom (e.g. `Button` + `Input` + `Checkbox`), at least one organism (e.g. `BidsTableCard`), and at least one of each primitive Taras called out (`Card`, `Label`, `Select`, `Checkbox`, `Switch`, `DropdownMenu`).
6. Run `pnpm --filter @kds/nextjs-install-check build`. The build must pass with zero console errors, zero missing peer deps, and zero Server/Client boundary errors. If any Radix-composing primitive is missing `"use client"`, the build fails here — loop back to Step 9.
7. Run `pnpm --filter @kds/nextjs-install-check dev` and open http://localhost:3100. Every component must render with the target app's font stack (not Inter) and with the correct semantic tokens.

#### Step 12 — Ship `INSTALL.md` at repo root (if check 19.1.m failed)

Goal: a single file at the repo root that walks the consuming application's team through the exact steps to drop `@kds/ui` into their Next.js app with zero config mirroring.

1. Create `INSTALL.md` at the repo root.
2. Include the 10 sections required by §3d: Prerequisites, Install the package, `next.config.mjs`, Layout import order, `next/font` setup, `--font-sans-override` override, Optional token overrides, Component usage example, Common failure modes and fixes table, Reference harness link.
3. Cross-reference the install-check harness at `apps/nextjs-install-check/` so the consuming team has both a written guide and a runnable reference.

#### Step 13 — Add a Storybook story per primitive (if check 19.1.n failed)

Goal: every file under `packages/ui/src/components/ui/*.tsx` (non-test, non-story) has a matching `.stories.tsx` sibling file. This is what makes **Primitives/** a reviewable section in Storybook.

1. List every primitive source file: `ls packages/ui/src/components/ui/*.tsx | grep -v '\.stories\.' | grep -v '\.test\.'`.
2. For every one that does not have a matching `<name>.stories.tsx` sibling, create one with `title: "Primitives/<PrimitiveName>"` and at least a `Default` story rendering the primitive in its default variant. Add more stories for variants and states as the primitive supports them.
3. Run `pnpm build-storybook`. Confirm the **Primitives/** section in the built Storybook lists every primitive.
4. Re-run check 19.1.n. Counts must match.

#### Step 14 — Fix install-check harness to use the target app's font stack (if check 19.1.o failed)

Goal: the install-check harness mirrors the target app's actual `next/font` setup so drop-in is genuinely validated, not faked with Inter.

1. Open `apps/nextjs-install-check/src/app/layout.tsx`. If it imports only `Inter` from `next/font/google`, rewrite the file.
2. Replace the font imports with the exact `next/font` families the target app uses (from §15 item 14 — for the reference project that's `Montserrat`, `Merriweather`, `Marcellus`, `IBM_Plex_Mono`).
3. Declare each font's CSS variable (`--font-montserrat`, `--font-merriweather`, etc.) and apply all variables to `<body>` className.
4. Open `apps/nextjs-install-check/src/app/globals.css` and update `--font-sans-override` to reference the new variables: `--font-sans-override: var(--font-montserrat), var(--font-merriweather), system-ui, sans-serif;`.
5. Run `pnpm --filter @kds/nextjs-install-check build`. If any ui-package component hard-codes `font-sans` or relies on Inter metrics, the build or the rendered output surfaces it now — fix the component, not the harness.
6. Open http://localhost:3100 via `pnpm --filter @kds/nextjs-install-check dev`. Every component must render in the target app's fonts, not Inter.

#### Step 15 — Remove appearance-named palette tokens from `@theme` (if check 19.1.p failed)

Goal: `@theme` contains only semantic tokens. No `--color-gray-500`, `--color-orange-500`, or any other palette-named slot.

1. Run the check: `grep -E "^\\s*--color-(gray\|orange\|blue\|red\|green\|yellow\|cyan\|slate\|stone\|zinc\|violet\|indigo\|amber\|pink\|rose\|teal\|sky\|emerald\|lime\|fuchsia\|purple\|neutral\|warm\|cool)-[0-9]+:" packages/ui/src/styles.css`. List every offending line.
2. For each offending token, find every semantic token in the same file that references it via `var(--color-<palette>-<n>)`. Inline the literal hex value directly into the semantic token and delete the palette-named declaration.
3. Example:
   ```css
   /* Before */
   --color-gray-500: #6b7280;
   --color-muted-foreground: var(--color-gray-500);

   /* After */
   --color-muted-foreground: #6b7280;
   ```
4. Re-run the grep. Zero matches.
5. Run `pnpm build && grep -c "#6b7280\|#f97316" apps/web/dist/assets/index-*.css` (use whatever hex values you just inlined). Counts must still be > 0 — proves the semantic tokens resolve correctly at build time.
6. Run `pnpm --filter @kds/nextjs-install-check build`. Must still pass.

### 19.3 Re-verify against the spec after migration

After every failed check from §19.1 has been addressed, re-run the full verification pass:

1. `pnpm typecheck` — clean across all workspace projects.
2. `pnpm test` — all existing tests pass, nothing regressed during the rewire.
3. `pnpm build` — clean build of `apps/web`.
4. `pnpm build-storybook` — clean Storybook build.
5. `pnpm --filter @kds/nextjs-install-check build` — clean build of the install-check harness (Phase 2).
6. `grep -c "#F97316" apps/web/dist/assets/index-*.css` — returns > 0.
7. `grep -rn "from ['\"]lucide-react['\"]" packages apps` — returns zero.
8. `grep -rn "<select\\|<input type=\"checkbox\"" packages/ui/src/components --exclude-dir=ui` — returns zero.
9. `grep -rnE "(text\|bg\|border)-\[#" packages/ui/src apps/web/src` — returns zero (Phase 2).
10. `ls packages/ui/src/components/ui/*.tsx | grep -v '\.stories\.' | grep -v '\.test\.' | wc -l` equals `ls packages/ui/src/components/ui/*.stories.tsx | wc -l` — every primitive has a story (Phase 2).
11. `grep -E "^\\s*--color-(gray\|orange\|blue\|red\|green\|yellow\|cyan\|slate\|stone\|zinc\|violet\|indigo\|amber\|pink\|rose\|teal\|sky\|emerald\|lime\|fuchsia\|purple\|neutral\|warm\|cool)-[0-9]+:" packages/ui/src/styles.css` — returns zero (Phase 2).
12. `grep -E "<target-app-fonts>" apps/nextjs-install-check/src/app/layout.tsx` — returns at least one match. Inter-only harness fails (Phase 2).
13. Open `pnpm dev` and `pnpm storybook` in two browser tabs. The rendered font, colors, and components must match pixel-for-pixel.
14. Open http://localhost:3100 (the install-check harness) and visually confirm every rendered component uses the target app's font, not Inter (Phase 2).
15. Run the §18 Per-chunk Acceptance Gates against **every existing chunk**, not just the new work. Any chunk that fails a gate goes back to the Builder.
16. Add a row to `DRIFT_REPORT.md` noting the migration date and which §19.1 checks were addressed.

If all sixteen pass, the existing project is now spec-compliant and can continue in Phase 1 (§6) for any remaining screens using the current spec instead of the older version it was scaffolded against.

### 19.4 Migration anti-patterns (do not do these)

- ❌ **Re-scaffold the repo from scratch and copy-paste the existing code over.** Phase 0 is for new projects, not migration. Use this section.
- ❌ **Apply all seven steps in one commit.** The point of migrating step by step is to keep the tree green between each step so you can bisect if something breaks.
- ❌ **Skip the post-`shadcn add` lucide cleanup.** If you leave lucide imports in, Step 5 will look like it passed (fewer matches) but the codebase will still have them. Always run the cleanup as part of Step 3.
- ❌ **Rewire every domain component in a single giant diff.** Do one per commit. Giant rewire PRs are unreviewable and hide regressions.
- ❌ **Name semantic tokens by appearance** (e.g. `--color-orange-500`, `--color-blue-700`). Phase 2's entire point is that names describe design intent (`--color-primary`, `--color-accent`), not Figma appearance. If you skip Step 8 or half-migrate with appearance-named tokens, the consuming app cannot swap the palette without a codebase-wide rename.
- ❌ **Skip Step 9 (`"use client"` directives) thinking "the app already works on localhost."** The install-check harness is a Next.js App Router build, which is the only environment that surfaces missing `"use client"` directives. Skipping Step 9 means the harness fails at Step 11 and you loop back anyway.
- ❌ **Build the install-check harness against Inter instead of the target app's actual font stack.** The harness exists to catch assumptions that don't hold in the real target app. If the harness uses Inter, it catches nothing useful. This is the single most common failure mode of the install-check step and the pipeline is required to grep-reject it (step 6.i + §17F).
- ❌ **Ship a primitive without a Storybook story.** "We'll add the story later" becomes "the primitive ships without being independently reviewable" which becomes "Taras opens Storybook, sees no **Primitives/** section, and rejects the delivery." Every `.tsx` in `components/ui/` must have a `.stories.tsx` sibling in the same commit (Phase 0 step 6.b2, §14 rule 6).
- ❌ **Declare appearance-named palette tokens in `@theme`** (e.g. `--color-gray-500`, `--color-orange-100`) even as a "hidden internal palette" that components don't reference. Their existence is the violation. Inline the hex values directly into the semantic tokens instead (§7 + §19 Step 15).
- ❌ **Update the spec version the project is tracking before finishing the migration.** If the project's README says "built against spec version X," only bump that reference after §19.3's full verification pass (now 16 checks, including the Phase 2 additions).

> **The rule:** a migrated project should be byte-for-byte indistinguishable from a project that was scaffolded fresh against the current spec. If there is any visible difference between a migrated chunk and the same chunk scaffolded from scratch, the migration is not done.

---

*End of spec. Hand this file to any team member and they should be able to:*

1. *Wire up all three tools — Claude Code, the Claude Chrome extension, the Figma MCP server, AND the Figma REST API — and run the §3a connection check to confirm mode D (the default).*
2. *Spawn the agent roster (§4) with their explicit local-verification responsibilities.*
3. *Drive every chunk through the §6a pixel-perfect loop.*
4. *Enforce the §17 code quality bar and the §18 per-chunk acceptance gates.*
5. *Deliver a pixel-perfect, tested, deployed React build with a complete drift report at the end.*

*Two entry points exist:*
- *For **new projects**, start at §6 Phase 0 and run the scaffolding sequence.*
- *For **projects already built against an earlier version of this spec**, start at §19 and follow the migration steps.*

*The four client acceptance criteria from §2 are the contract. Everything else in this spec is the procedure that keeps that contract.*
