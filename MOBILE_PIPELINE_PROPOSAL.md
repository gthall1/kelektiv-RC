# Kelektiv Mobile Design-to-Code Pipeline

A system that turns ideas into production-ready React Native code, regardless of whether work starts from a spec, from code, or from Figma. Protocols is the pilot. The web pipeline (Figma MCP + Chrome MCP + shadcn + Tailwind + semantic tokens) is the proof of concept on the Figma-first path. This is the mobile counterpart, broadened to cover the two faster paths Kelektiv runs more often today.

The shift from v1 of this document: v1 assumed Figma is the source of truth and code is downstream. That covers one of three scenarios Kelektiv actually works in. v2 makes code-first the default path and treats Figma-first as one valid entry point among three. All three converge into the same shared system.

---

## 1. The Three Scenarios

Every project at Kelektiv starts in one of three places. The system has to support all three without forcing a rebuild between them.

| Scenario                            | Starts with  | Path                                                                                                   | When                                                                                                      |
| ----------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| 1. Code-first, stay in code         | An idea      | PM agent → spec → CTO agent → v0 in code → iterate in code → optional `DESIGN.md` polish               | Speed is the priority. UI quality is "good enough" once `DESIGN.md` fires. No designer involvement needed |
| 2. Code-first, design layered later | An idea      | PM agent → spec → CTO agent → v0 in code → push to Figma → designer refines on top → sync back to code | Speed first, polish after. Designer joins once the structure is right, refines on top of a real product   |
| 3. Figma-first                      | A Figma file | Designer designs in shared system → coding agent reads Figma → builds product → iterate in code        | Design thinking comes first. The Figma file already follows the Kelektiv mobile design system             |

**Default is Scenario 1 or 2.** Scenario 3 is supported but not the primary path, since most projects now move faster than design-first allows.

The load-bearing idea: a project can start anywhere, but it always converges into the **same shared system** (tokens, primitives, manifests, mappings). That convergence is what makes scenario switching free.

---

## 2. The Shared System

Whichever scenario a project starts in, the artifacts are the same. This is what makes code → Figma and Figma → code work without rebuilding.

| Artifact           | Role                                                                                                                           | Lives in                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| Semantic tokens    | Single source of design intent (`color/primary`, `spacing/4`, etc.). Same names across Figma and code                          | `packages/tokens` (code) + Figma Variables (design) |
| Primitive layer    | Untouched Gluestack v3 primitives. Project styling never modifies primitives                                                   | `packages/ui/src/primitives`                        |
| Variant layer      | Project-specific styling on top of primitives. Composed from tokens only                                                       | `packages/ui/src/variants`                          |
| Component manifest | Machine-readable map: component name → props → variants → tokens used. The bridge between Figma components and code components | `packages/ui/manifest.json`                         |
| `DESIGN.md`        | Brand voice, hierarchy rules, polish guidance for the agent when no designer is in the loop                                    | Per-project root                                    |

**The convergence rule:** a component in code maps 1:1 to a component in Figma via the manifest. Token names are identical. Variant names are identical. The manifest is the contract that lets either side push changes the other can read.

---

## 3. Stack

| Layer                | Choice                                                                     | Why                                                                                                                                    |
| -------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Framework            | Expo + React Native + TypeScript                                           | Industry default, fastest setup, covers 90% of native needs without ejecting                                                           |
| Styling              | NativeWind                                                                 | Tailwind syntax, zero runtime cost, semantic tokens port directly from web                                                             |
| Component primitives | Gluestack v3                                                               | Accessible by default, modular, fastest onboarding. Untouched at the primitive layer; project styling lives in the variant layer above |
| Icons                | lucide-react-native (routed through one `Icons.tsx` module)                | Same single-source pattern as web                                                                                                      |
| Component review     | Storybook for React Native                                                 | Same review surface as web                                                                                                             |
| Testing              | Jest + @testing-library/react-native                                       | RN equivalent of Vitest + Testing Library                                                                                              |
| Token transform      | Style Dictionary                                                           | One source of tokens, transforms into NativeWind config and Figma Variables                                                            |
| PM agent             | Claude / Codex with PM prompt + spec template                              | Scope clarification. Output is `SPEC.md`                                                                                               |
| CTO agent            | Claude / Codex with CTO prompt + starter access                            | Reads spec, scaffolds repo, generates v0 in code                                                                                       |
| Figma sync           | Figma Console MCP + custom sync layer (component manifest is the contract) | Push code → Figma (Scenario 2). Pull Figma → code (Scenario 3)                                                                         |

---

## 4. Scenario 1: Code-First, Stay in Code

The fastest path. No designer involvement at any point.

```
[Idea]
    ↓ PM agent (scope, users, flows, constraints) → SPEC.md
    ↓ Operator approves spec
    ↓ CTO agent (reads SPEC.md, scaffolds from create-kelektiv-mobile-app, generates v0)
    ↓
[Working v0 in React Native]
    ↓ Operator iterates with agent (refine flows, add features)
    ↓ Optional: DESIGN.md fires (polish pass: hierarchy, rhythm, brand)
    ↓
[Shippable product]
```

**PM agent.** Asks pointed questions until scope is concrete. Output is a `SPEC.md` with users, flows, constraints, success criteria. Operator reviews and approves before CTO agent runs.

**CTO agent.** Reads `SPEC.md`. Scaffolds from `create-kelektiv-mobile-app` starter. Generates v0 by composing from the existing primitive + variant layer. Never invents components. Output is a working React Native app, not a mockup.

**`DESIGN.md`.** Optional. When the operator wants to elevate UI quality without going to Figma, `DESIGN.md` gives the agent the brand voice, hierarchy rules, and polish guidance to refine the existing v0. Same agent, different prompt set.

**No Figma sync runs in this scenario.** Figma is not the source of truth. The manifest still exists so the project can switch into Scenario 2 later without rework.

---

## 5. Scenario 2: Code-First, Then Design Layered

Same start as Scenario 1. Diverges once the operator decides the structure is right and design polish should come from a designer, not `DESIGN.md`.

```
[Idea]
    ↓ PM agent → SPEC.md
    ↓ CTO agent → v0 in code
    ↓ Operator iterates in code until structure is solid
    ↓ Push to Figma (component manifest → Figma components, screens → frames)
    ↓
[Mirrored Figma file: real components, real tokens]
    ↓ Designer refines (layout, hierarchy, polish) on top of the working product
    ↓ Sync back to code (variant changes, token tweaks, layout adjustments)
    ↓
[Refined product, no rebuild]
```

**Push to Figma.** The component manifest is read by the sync layer. Each code component becomes a Figma component with matching variants. Each screen becomes a Figma frame composed of those components. Tokens are written as Figma Variables. The designer opens Figma to a working starting point, not a blank canvas.

**Designer scope.** Refine layouts, adjust hierarchy, tweak tokens, add states. Never invent net-new components in Figma without going through the variant layer. The sync layer rejects changes that introduce ungrounded components.

**Sync back to code.** Token changes propagate to `packages/tokens`. Variant tweaks propagate to `packages/ui/src/variants`. Layout changes propagate to the screen-level code. The primitive layer is never touched by the sync (Gluestack stays untouched per the architecture rule).

**What does not sync.** Behavior, navigation, business logic, API calls. Code owns these. The designer does not modify them in Figma; the sync layer does not propagate them back if accidentally introduced.

---

## 6. Scenario 3: Figma-First

The original v1 path. Supported, but not the default. Used when design thinking has to come first or when an existing Figma file is the starting input.

```
[Figma file]
    ↓ Figma MCP + Figma Console MCP (extract tokens + component manifest)
    ↓
[tokens.json + component-manifest.json]
    ↓ Style Dictionary transforms tokens into NativeWind config
    ↓ CTO agent reads manifest, composes from existing library
    ↓
[React Native code: primitives → variants → screens]
    ↓ Storybook RN renders each component in isolation
    ↓ ios-simulator-mcp + Maestro MCP verify visual + behavior vs Figma
    ↓
[Pull request with side-by-side screenshots]
```

**Figma rules (still apply in this scenario).** No tool fixes a messy Figma file. These four rules are the upstream contract every Figma input must meet:

1. **Naming.** Every component, variant, state follows `[Component]/[Variant]/[State]`. Auto-layout at every level. No absolute positioning inside components.
2. **Components and Variants.** Use Figma Components with named Properties (`variant`, `size`, `state`, `with-icon`). Properties map 1:1 to React Native props during generation.
3. **Semantic tokens, not literal.** Tokens named by intent (`color/primary`, `radius/md`, `spacing/4`), not appearance.
4. **Modes for theming.** Figma Variables with modes (light/dark, brand variants).

**Why this scenario is becoming rare.** Most clients now want to ship something usable before committing to a full design pass. Scenarios 1 and 2 absorb that demand. Scenario 3 stays for projects where the Figma file already exists or where a designer-led discovery phase is part of the engagement.

---

## 7. Two-Way Sync

v1 of this document explicitly ruled out two-way sync ("we don't try to round-trip both directions"). That call was correct only for Scenario 3. For Scenarios 1 and 2 it is wrong: the system has to round-trip cleanly or those scenarios don't work.

Two-way sync is bounded by three rules:

1. **Direction of authority depends on the scenario, not fixed.** Scenario 1: code is the only authority. Scenario 2: code is the authority for behavior, Figma is the authority for visual refinement after the handoff. Scenario 3: Figma is the visual authority, code owns behavior.
2. **The component manifest is the contract.** Both directions read and write through it. A change that cannot be expressed in the manifest is rejected.
3. **Primitive layer is sync-immune.** Gluestack primitives are never modified by either direction. All changes flow through the variant layer.

**What sync handles cleanly:**

- Token values (color, spacing, radius, type ramp)
- Variant additions and tweaks (new sizes, new states, new combinations)
- Screen layout (spacing, hierarchy, component arrangement)
- Text content

**What sync does not handle:**

- Behavior, navigation, business logic, data flow (code-only)
- Net-new primitives (must go through the unbundled architecture, not the sync)
- Gestures, animations, haptics (code-only; design specs can describe but not generate)

**Why this is harder than v1 admitted.** Past attempts (Anima, Builder, Locofy) hit a drift wall because they tried to round-trip everything. The constraint here is aggressive: only what the manifest expresses. Inside that constraint, two-way sync is a solved problem. Outside it, drift is guaranteed.

---

## 8. AI Workflow Per Scenario

The CTO agent is the same agent across all three scenarios. What changes is the input source and the verification target.

| Step                | Scenario 1                                  | Scenario 2                                          | Scenario 3                         |
| ------------------- | ------------------------------------------- | --------------------------------------------------- | ---------------------------------- |
| Input               | `SPEC.md` from PM agent                     | `SPEC.md` + later, refined Figma                    | Figma file + manifest extraction   |
| First pass          | Generate v0 from spec, compose from library | Generate v0 from spec                               | Generate from Figma manifest       |
| Polish source       | `DESIGN.md` (optional)                      | Designer in Figma, synced back                      | Figma is already the polish source |
| Verification target | `SPEC.md` user stories + `DESIGN.md`        | Figma frame post-refinement                         | Figma frame                        |
| Drift gate          | Pre-commit + agent prompt rules             | Pre-commit + sync layer rejection + screenshot diff | Pre-commit + screenshot diff       |

The load-bearing piece across all three is the agent's instruction set, not its capability. The rules in `CLAUDE.md` plus the spec doc plus the pre-commit hook is what keeps the agent honest over time. Scenarios 2 and 3 add the sync layer's rejection logic as a fourth gate.

---

## 9. Verification Loop

The web pipeline's trust comes from Chrome MCP closing the loop. Mobile uses three production-ready MCPs:

| Tool                               | Role                                                                        |
| ---------------------------------- | --------------------------------------------------------------------------- |
| ios-simulator-mcp (joshuayoes)     | Primary visual verification on iOS. Screenshots, taps, swipes, UI hierarchy |
| Maestro MCP (mobile.dev, official) | Behavior verification, end-to-end flows in natural language. iOS + Android  |
| mobile-mcp (mobile-next)           | Cross-platform Android coverage and real-device validation                  |

**Per-scenario verification:**

- **Scenario 1.** Visual diff between v0 and `DESIGN.md` spec (when `DESIGN.md` fires). Behavior verified by Maestro flows derived from `SPEC.md` user stories.
- **Scenario 2.** After designer refinement and sync back, the same loop as Scenario 3: simulator screenshot vs Figma frame. Pixel diff above threshold fails the build.
- **Scenario 3.** Figma frame is ground truth. Screenshot diff per Storybook story, per screen.

The simulator + Maestro combination gives the agent eyes (visual diff) and hands (run flows, capture state) in every scenario.

---

## 10. Drift Prevention

Drift is bounded by the system, not avoided. Strategy: make every drift either impossible or visible. Two-way sync introduces new drift vectors that need new gates.

| Drift type                                                                   | Prevention                                                                                                                     |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Inline hex / px values                                                       | Pre-commit grep blocks `text-[#`, `bg-[#`, `w-[Npx]` patterns                                                                  |
| Third-party icons outside `Icons.tsx`                                        | Pre-commit grep blocks `lucide-react-native` imports outside `Icons.tsx`                                                       |
| Component visual drift from Figma (Scenarios 2, 3)                           | CI runs simulator screenshot diff per Storybook story; pixel diff above threshold fails the build                              |
| Net-new components that should reuse existing                                | PR template requires "library search" justification; agent prompt blocks invention                                             |
| Token slot drift                                                             | Tokens regenerate from manifest on a schedule; diff opens a PR for review                                                      |
| Primitive layer modifications                                                | Pre-commit grep blocks edits inside `packages/ui/src/primitives` outside dependency upgrades                                   |
| Sync layer pushing un-manifested changes                                     | Sync layer rejects any change that cannot be expressed in the component manifest. Logged in the drift report                   |
| Designer adding net-new Figma components without code grounding (Scenario 2) | Push-to-Figma is one-way only for net-new; designer additions surface in the next sync as drift report items, not auto-applied |

---

## 11. Pixel-Perfect, Honestly Defined for Mobile

Web has no safe areas, no font scaling, no minimum gesture targets. Mobile has all three. A mobile component is pixel-perfect when:

1. Visual layout matches the source of truth within 4pt at the design device size (source of truth is `DESIGN.md` output for Scenario 1, Figma for Scenarios 2 and 3)
2. Text scales with system font preference (Dynamic Type on iOS, font scale on Android)
3. Touch targets meet 44pt (iOS HIG) and 48dp (Material) minimums
4. Safe area insets respected on every screen (notches, home indicators, status bars)
5. All colors, radii, spacing, typography come from semantic tokens
6. Component renders identically in Storybook, simulator, and a real device

Anything looser is not production-ready mobile.

---

## 12. Scaling Across Projects

Most of the design system work is one-time at the Kelektiv baseline. Per-project work is brand overlay plus a thin shelf of company-specific compositions. Same per scenario.

**Project kickoff (any scenario):**

1. **Scaffold from `create-kelektiv-mobile-app` starter.** Monorepo, primitive layer, variant layer, semantic tokens, install-check harness, pre-commit hooks, CI gates, manifest scaffold, sync layer pre-wired. About 1 day.
2. **Brand token override.** Operator or agent maps the project's brand into existing semantic slots. Hours.
3. **Choose entry scenario.** Idea-only goes to Scenario 1 or 2. Existing Figma goes to Scenario 3.
4. **Coverage audit (Scenarios 2 and 3 only).** Agent walks the project's frames or refined Figma, flags which map to existing primitives + shared variants, which need company-specific net-new.
5. **Generate or refine.** Per the scenario flow.

The cost difference: Scenario 1 saves the design phase. Scenario 2 spends the design phase only on what's worth refining. Scenario 3 is the slowest because it requires a full Figma file before generation can start.

---

## 13. Tradeoffs and Where It Breaks

- **Two-way sync is harder than one-way.** v1 ducked this. v2 takes it on. The mitigation is the manifest contract: only manifest-expressible changes round-trip. Anything else is logged as drift, not silently propagated.
- **PM agent and CTO agent need scope discipline.** Scope creep in PM output produces a bloated v0. Library invention in CTO output produces drift. The same instruction-set discipline that keeps the iteration agent honest applies to both.
- **`DESIGN.md` is a weaker polish signal than a designer.** For projects that need real design quality, Scenario 2 exists. `DESIGN.md` is the "good enough" path, not the "premium" path.
- **Bad Figma input is still the biggest failure mode in Scenario 3.** No MCP fixes an unstructured Figma. The four rules in Section 6 are the upstream contract.
- **Net-new component sprawl.** Without discipline the agent generates new components instead of composing existing ones. PR review and library-search-first instruction mitigate but don't eliminate.
- **Android verification is weaker than iOS today.** ios-simulator-mcp is mature; mobile-mcp + Maestro on Android is acceptable for v1, revisit when Android becomes a hard constraint.
- **Visual diff doesn't catch every interaction issue.** Haptics, gesture velocity, animation timing still need some manual QA.
- **Gluestack v3 is younger than shadcn.** Less battle-tested, but the unbundled architecture means we own the variant layer and can patch as needed without touching primitives.

---

## 14. Figma Console MCP: Where It Fits

TJ Pitre's Figma Console MCP is an input/output layer for Figma, not a full pipeline. Critical for Scenarios 2 and 3, unused in Scenario 1.

**Useful:** shaped extraction calls (`figma_get_design_system_kit`, `figma_get_variables`, `figma_get_styles`) return structured token data instead of dumping the whole node tree, directly addressing token-burn. Cloud mode reads Figma variables on any paid plan (official Figma REST needs Enterprise for variables). `figma_check_design_parity` automates code-vs-Figma comparison, which is the verification primitive both Scenarios 2 and 3 need.

**Caveats:** only as good as the Figma file. Third-party (Southleft, MIT). 94+ tools but only ~6 are relevant to this pipeline.

**Decision:** include alongside the official Figma MCP. Used in Scenario 2 (push to Figma, sync back) and Scenario 3 (read Figma, generate code). Not used in Scenario 1.

---

## 15. Next Steps

Validation tasks before broad rollout:

1. **Token extraction validation (1 to 2 days).** Run Figma Console MCP against a test Figma. Confirm semantic tokens extract cleanly and round-trip back into Figma Variables without loss. Validates the sync foundation.
2. **PM + CTO agent spike (3 to 4 days).** Build one Protocols screen end-to-end via Scenario 1 (idea → PM agent → CTO agent → v0). Validate the PM agent produces a tight spec, the CTO agent composes from the existing library, and the output meets the pixel-perfect definition before a designer touches it.
3. **Code → Figma sync spike (3 to 4 days).** Take the Scenario 1 output, push to Figma, refine, sync back. Validate manifest-expressible changes round-trip cleanly and non-expressible changes surface as drift report items, not silent failures.
4. **Stack spike (3 to 4 days).** Same Protocols screen end-to-end on Scenario 3 (Figma-first), to confirm the original path still works alongside the new ones.
5. **Starter template (about 1 week).** Once 1 to 4 validate, codify the entire setup as `create-kelektiv-mobile-app` so every future project starts at day 30 instead of day 0, regardless of scenario.

After these, Protocols converts at speed via whichever scenario fits. Company A and Company B inherit the same baseline on day 1 with all three scenarios available.

This is the 65% confidence direction. Ready to pressure-test and iterate. The full system spec (in the shape of `FIGMA_TO_REACT_SPEC.md`) follows once the v2 direction is approved.
