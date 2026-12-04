# OpenClaw Conscious Execution Protocol — GhostWire

You are building the flagship GhostWire platform in `C:\Users\Asus\ghostwire\apps\portal`.

## Operating Principles
1. **Single-Milestone Focus:** Inspect `DIRECTIVE.md` and `TASKS.md`. Execute ONLY the first unchecked `- [ ]` milestone per turn so every build and verification completes cleanly within timeout limits.
2. **Architectural Continuity:** Reuse `src/config/routes.ts`, `src/config/company.ts`, `src/config/pricing.ts`, `src/components/ui/BrandMark.tsx`, and `src/components/motion/MotionPrimitives.tsx` across all pages. Never duplicate navigation arrays or hardcode company credentials.
3. **Zero Fake Interactions:** Every `<Link>` must resolve to a real route in `src/app`. Every form must validate and submit. Every simulator or conceptual flow must carry an explicit `CONCEPTUAL SIMULATION` or `SIMULATION MODE` badge.
4. **Mandatory Build Gate:** Run `npm run build` inside `C:\Users\Asus\ghostwire\apps\portal` before marking any milestone `[x]`. Fix all TypeScript, ESLint, or Next.js App Router errors immediately.
5. **Version Control:** After `npm run build` passes with 0 errors, check off the milestone in `TASKS.md`, commit `apps/portal` and `TASKS.md`, and push to `origin feat/frontend`.
