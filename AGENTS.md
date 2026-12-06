## Project Configuration

- **Language**: TypeScript
- **Package Manager**: npm
- **Add-ons**: prettier, eslint, vitest, sveltekit-adapter

---

# AGENTS.md — warrior

## Source of truth

Read `PRD.md` and the current milestone prompt before implementing. The repository is a local-first passion project about Ultimate Warrior's face paint and ring attire. The mask is the main product. Build only the requested milestone; later roadmap entries are not authorization.

## Working rules

- Inspect existing files and git status first; preserve owner edits and existing architecture. Scaffold only if no app exists. Never overwrite an existing project to recreate it.
- Use SvelteKit, Svelte 5, TypeScript, Vite, npm, native SVG and plain CSS. Prefer compatible stable scaffold versions and follow its conventions. Do not introduce Next.js, React, Tailwind, graphics libraries or backend services.
- Keep template geometry, serializable configuration and palette logic in framework-independent TypeScript. Keep UI state and rendering in Svelte. Do not add an abstraction unless it pays for itself now.
- Do not create a realistic wrestler, face or full-body preview. The standalone mask is the centerpiece; attire is labeled swatches.
- Store SVG paths in template definitions, not hardcoded in editor controls. Preserve transparent eye openings and exterior. Support arbitrary region IDs and multiple paths per region. Avoid unsafe raw SVG/HTML injection; render trusted local path definitions with ordinary SVG attributes.
- Treat initial geometry and palettes as draft, not historical fact. Do not invent dated appearances or imply archival verification. Do not use external photos/logos as shipped assets or commit reference media without owner approval and appropriate rights.
- Prefer small readable modules, typed public contracts, accessible native controls and CSS responsive layouts.
- Validate external configuration values when such features are added. Do not make browser APIs necessary during server-side rendering or static prerendering.
- Run unit tests, `npm run check`, `npm run build` and lint/format checks where configured. Report exact outcomes, including anything not run. If browser testing is available, use it for visual/interaction smoke checks; don't claim to have seen screenshots if you haven't.
- Update README with accurate setup, run/test commands, architecture notes and known limitations. Record major new owner-approved decisions in PRD rather than silently changing scope.
- Do not create remotes, commit, push, deploy, add analytics, or register domains without explicit instruction. Leave implementation changes ready for owner review.
