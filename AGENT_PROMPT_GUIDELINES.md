
## FIGMA_TO_REACT_SPEC Compliance

### lucide-react is FORBIDDEN
- NO imports from lucide-react anywhere in the codebase
- ALL icons must come from `packages/ui/src/components/icons/Icons.tsx`
- This applies to icons in primitives AND domain components
- When a new primitive is added via shadcn CLI, mandatory post-add cleanup must swap lucide imports to Icons imports

### Post-add cleanup for shadcn primitives (MANDATORY)
After any `npx shadcn add <name>` call:
1. Find all `import { ... } from "lucide-react"` statements
2. Replace each imported icon with the matching export from `packages/ui/src/components/icons/Icons.tsx`
3. If the icon doesn't exist in Icons.tsx, add it as a placeholder with `data-pending-asset="true"`
4. Delete the `lucide-react` import entirely
5. Run `pnpm typecheck` to confirm
6. Grep entire monorepo: `grep -r "from ['\"]lucide-react['\"]" packages apps` must return zero
7. Confirm lucide-react is not in any package.json

### Icon module management
- Icons.tsx is the single source of truth for all glyphs
- When Figma exports assets arrive, swap SVG files in place without touching component code
- All icon references in components automatically use the new assets via the Icons module
