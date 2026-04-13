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

> **Icons & assets policy:** This spec **does not** allow the use of generic third-party icon libraries (lucide-react, react-icons, heroicons, etc.). The Figma file's own icon library is the source of truth — see §3b below.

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

## 3b. Exact-Assets Requirement (NON-NEGOTIABLE)

**Every visual asset in every component must come directly from the Figma file. Generic icon libraries, inline SVG approximations, and "looks close enough" placeholders are all rejected.**

This is the single most important rule in this spec. It is the difference between a design system that the design team can actually rely on and one that quietly drifts every release.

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

## 4. The Agent Roster

Each project uses a **team of specialized agents**, not one generalist. Spawn each one with a clear, narrow responsibility. The human operator orchestrates them.

> **Every agent below has a "must verify locally" responsibility.** No agent is allowed to declare its work complete without having actually run the dev server and observed the result. "It compiles" is not verification. The agent must have screenshotted the chunk in the running app and compared it against the matching Figma node.

| Agent | Responsibility | Must verify by | When to invoke |
|---|---|---|---|
| **Architect Agent** | Decides the project structure, stack versions, folder layout, token strategy, and naming conventions. Runs the §3a connection check and chooses the operating mode. Produces the initial scaffolding plan. | Running `pnpm install`, `pnpm dev`, `pnpm storybook`, `pnpm test`, `pnpm typecheck`, `pnpm build` to confirm every command in §15 actually works on a clean checkout. | **Once** at project kickoff, and again whenever a structural decision is needed. |
| **Figma Inspector Agent** | Drives the **Claude Chrome extension** (and optionally MCP / REST API) to open the Figma link in the browser, navigate to each frame/layer, and read the Figma right-hand inspector panel. Extracts variables/tokens, color styles, text styles, spacing, effects, auto-layout settings, and component structure. Produces a structured "design manifest" for each screen and chunk. | Reading at least three leaf elements per chunk and recording the exact hex/font/spacing values, not the wrapper-only summary. The manifest must show the values came from leaves, not eyeballs. | At the start of every screen, and again per chunk. |
| **Builder Agent** | Implements the React components for one chunk at a time using the design manifest. Wires up tokens, variants, props, and Storybook stories. Uses placeholder icons from the consolidated `Icons.tsx` module if real assets are not yet supplied (per §3b). | Running the dev server and confirming the chunk renders without errors AND that every prop combination in the Storybook story produces a valid render. | Per chunk. Never give it a whole screen at once. |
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

## 7. Token Strategy (1:1 with Figma)

A "token" is any reusable design value: color, spacing, radius, type ramp, shadow, etc. The most common cause of drift is the codebase reinventing tokens with "nicer" names. **Do not.** Token names in the React project must match Figma variable names exactly.

In practice, modern Figma files often define their color variables using the Tailwind palette directly (e.g. `tailwind colors/cyan/400 = #22D3EE`). When this is the case, the React project should reference the literal Tailwind hex / token directly rather than aliasing it to a project-specific name. This keeps the trace from the Figma variable → the React class line as short as possible.

Every project must maintain a **token map table** in its README listing:
- Hex value
- Tailwind palette name (if applicable)
- Where the token is used in the codebase

Example:

| Hex | Tailwind | Usage |
|---|---|---|
| `#22D3EE` | cyan-400 | SegmentedBar positive band |
| `#0E7490` | cyan-700 | SegmentedBar negative band |
| `#F97316` | orange-500 | Brand, page filters background, primary CTA |
| `#444444` | — | Comparison frame background (custom value) |

If a Figma value has no Tailwind equivalent, it goes in the project's `@theme` block in `styles.css` with a name that mirrors the Figma variable verbatim.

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

### e) Tailwind v4 in a monorepo needs `@source` to scan workspace packages
If your design system lives in `packages/ui` and your screen lives in `apps/web`, Tailwind v4 will only scan the app's own source by default. Utility classes used inside the design-system package will be missing from the bundle and the components will render unstyled. Add an explicit `@source "../../../packages/ui/src/**/*.{ts,tsx}"` directive to the app's CSS file. This was the single biggest "everything is broken" failure during the first build.

### f) The screen container width matters
A `w-fit` flex container will be as wide as its widest child. If chunk A is 1184px and chunk B is 1472px, the container is 1472 and chunk A looks left-aligned with empty space on the right. Decide up front whether chunks should be center-aligned in a fixed-width container or stretched, and stick to it. The Figma frame is 2969px wide; the showcase chunks themselves range from 928 to 1472. Pick a container width that accommodates the largest chunk without horizontal scroll on a 1440-wide laptop.

### g) Fonts must be loaded from chunk 1, not at the end
Loading Inter (or the brand font) in step 0 of the scaffolding means every text size you tune in chunk 1 is correct. Loading it after chunk 13 means every text size you tuned was wrong because `ui-sans-serif` has different metrics, and now you have to re-tune everything.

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
5. **Storybook must be deployable.** `pnpm build-storybook` must produce a static bundle that the Release Agent can ship to Vercel for the design team to review. This is what makes the review surface "shareable" rather than "I have to be on the dev's laptop."
6. **No Storybook entry = no sign-off.** A chunk whose component does not appear in Storybook fails §2.4 and cannot be marked done, even if it renders correctly inside the screen route.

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
9. **Figma color variables export** (the file's TailwindCSS / Theme / Mode variable mappings) — **REQUIRED on day 1.** Per §3a, no eyeballed hex codes are allowed. The export must list every color variable with its name and hex value. If the file uses Tailwind variables, the operator can reference Tailwind palette directly (e.g. `text-cyan-400`). If it uses a custom token system, the JSON must be checked into the repo as `tokens/colors.json` and the operator wires it into `@theme { ... }` in `styles.css` 1:1, no name changes.
10. **List of every interactive element with its expected behavior**: which buttons navigate where, which selects fetch what data, which checkboxes are pre-checked. The showcase screen does not need to wire real navigation but it must respect the right default state per §14a.
11. **Responsive breakpoints if any.** If the design has tablet / mobile variants, link them. If not, confirm the policy from §14b ("fixed-width with horizontal scroll").
12. **Figma REST API token** — **REQUIRED on day 1.** Mode D (the spec's default) needs a read-scope token for `https://api.figma.com/v1`. The token must have access to the project file. Hand it to the operator via a secure channel (1Password, Bitwarden, Vault, etc.) — **never** committed to the repo. The operator stores it in their local environment as `FIGMA_TOKEN` and uses it in `curl` calls and the MCP server config. If the design team cannot provide a token, the project must fall back to mode B (Chrome + MCP) or mode A (Chrome only) and that must be logged in the drift report. See §3a connection check step 3.
13. **Figma MCP server bootstrap** — **REQUIRED on day 1.** Confirm with the operator that `figma-developer-mcp` is installed and configured in their `~/.claude.json` under `mcpServers.figma`. If not, the operator runs `npx -y figma-developer-mcp --figma-api-key <token>` once to verify the binary works, then adds it to the Claude Code MCP config and restarts Claude Code. The Architect Agent's connection check (§3a step 2) confirms it. If the MCP server cannot be installed in the operator's environment, the project falls back to mode C (Chrome + REST) or mode A (Chrome only) and that must be logged in the drift report.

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

*End of spec. Hand this file to any team member and they should be able to:*

1. *Wire up all three tools — Claude Code, the Claude Chrome extension, the Figma MCP server, AND the Figma REST API — and run the §3a connection check to confirm mode D (the default).*
2. *Spawn the agent roster (§4) with their explicit local-verification responsibilities.*
3. *Drive every chunk through the §6a pixel-perfect loop.*
4. *Enforce the §17 code quality bar and the §18 per-chunk acceptance gates.*
5. *Deliver a pixel-perfect, tested, deployed React build with a complete drift report at the end.*

*The four client acceptance criteria from §2 are the contract. Everything else in this spec is the procedure that keeps that contract.*
