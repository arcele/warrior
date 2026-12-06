# warrior — Codex implementation prompts

Use one prompt at a time in the `warrior` repository. Read the prior milestone's result and run it locally before continuing. M1 and its visual refinement are intentionally separate from the larger studio.

## M1 — Scaffold and SVG rendering proof of concept

Copy the following into Codex with the repo as its working directory.

---

Implement Milestone 1 of `warrior`, a local-first Ultimate Warrior face paint studio. Read `PRD.md` and `AGENTS.md` first; treat them as the source of truth. Inspect the repository and current git status before making changes. It may contain only these documents.

**Goal:** Have one recognizable, independently recolorable standalone SVG mask running locally. The shape is the key deliverable, not the number of features. Do not build a full wrestler or realistic face.

### Tasks

1. Scaffold a minimal SvelteKit project with Svelte 5, TypeScript, Vite and npm if no app exists. Preserve existing docs and source. Check the installed Node version, use compatible stable dependencies, add the static adapter and prerender the root route. Configure Vitest and reasonable lint/format tooling if available without extra complexity. No Tailwind, external UI libraries, database or hosting integration.
2. Establish small, framework-independent models for a template (stable ID/version, coordinate system, labeled color regions and ordered geometry), a serializable configuration, and the palette. Make defaults deterministic. Allow a variable number of regions and multiple paths per region; avoid abstractions for functionality not yet built. Include simple validation for six-digit hex colors and template region keys. Attire default data may be included but attire editing is not part of M1.
3. Implement `classic-3`, an original three-color draft mask with separately editable outer, middle and inner regions. Use clean editable SVG geometry. Aim for the distinctive broad angular brow, eye openings, shaped outer contour and long descending cheek extensions. Make eye openings and exterior genuinely transparent across layers. Do not draw a face, pupils, skin, hair, torso, or body. Do not use a stock superhero mask. Do not claim accuracy for a historical event. If there is no owner-supplied visual reference, explicitly call this an approximate draft and leave the shape easy to revise. Do not fetch or embed external imagery.
4. Implement a reusable `PaintMask.svelte` that takes a template and color values and renders them with native SVG elements. Use the same component for preview and any future thumbnails. Geometry must live outside the UI. Make the preview responsive and sharp, with no hardcoded colored borders that alter the configuration. Use transparent eye cutouts rather than filling them with the background color.
5. Build the root page as a minimal studio: a prominent mask preview, Outer/Middle/Inner controls generated from template metadata, quick palette choices, native color inputs (optionally validated hex inputs), and Reset. Changes must show immediately without network calls. Use the documented lime/pink/black default. Plain CSS, responsive desktop/mobile layout, keyboard accessibility and visible focus. Label this a draft template. No additional templates, attire UI, randomization, sharing, export, persistence or archive in M1.
6. Add meaningful unit tests for default creation, region independence, valid/invalid colors, missing/unknown region handling and reset/default isolation. Test that template paths reference declared regions; avoid tests that pretend to prove visual accuracy. Keep UI interaction/browser tests lightweight if supported.
7. Update README: setup commands, app structure, where SVG paths live, how to tune geometry and run checks, and limitations. Run npm install as needed, unit tests, Svelte check, production build, and configured lint checks. If browser tools are available, smoke-test at desktop and mobile widths and verify color changes and reset; otherwise say that visual testing is pending. Do not fake any results.

### Acceptance criteria

- `npm run dev` opens a usable local studio at the root route.
- A single standalone three-region mask is visible at a useful size; no full character artwork.
- All three region colors can be changed independently, including black and white; reset returns documented defaults.
- Eye openings/exterior remain transparent on different backgrounds, with no gaps or unintended seams between layers.
- Geometry and core types have no Svelte dependency; the renderer consumes the template and configuration.
- No network dependency at runtime; static build, unit tests and Svelte check succeed.
- Art remains explicitly provisional pending the owner's visual review.

At completion, summarize implemented changes, important files, tests/check results, limitations (especially geometry), exact local run command and a suggested conventional commit message. Do not commit or deploy. Stop after M1.

---

## M1 follow-up — SVG geometry refinement (repeat as needed)

Use after opening the app locally and selecting one clear reference photo or sketch. Provide that image to Codex, or tell it the exact local path to a reference outside tracked assets. You can also include an annotated screenshot of the current rendering.

---

We are refining the M1 SVG artwork for `warrior`, not adding features. Read `PRD.md`, `AGENTS.md`, the current template and renderer. Use the reference image(s) and visual feedback I supply to guide the geometry. Preserve existing app behavior, region IDs, palette and controls.

Concentrate on the recognizable silhouette, brow/forehead contour, eye opening shape and placement, cheek extension length/angle, negative spaces and relative thickness of colored regions. Compare shapes rather than trying to extract exact historical hex values from old photography. If the reference shows asymmetry, do not automatically normalize it unless I ask. If no reference is actually available, rely only on my stated edits and report the limitation; do not invent evidence.

Change the original editable vector path geometry, not the photograph or a raster overlay. Do not copy reference photographs into the app. Ensure all paint layers respect transparent cutouts; do not use background-colored patches to fake transparency. Inspect at thumbnail and large preview sizes if tooling allows. Do not build a path editor, full face, second template, or additional features. Keep the draft status until I approve the art.

Run relevant checks and tests, explain which paths or contour points changed and why, and report remaining visual uncertainty. Do not commit. Stop after the artwork pass.

My visual feedback for this pass: [replace with specific corrections and reference path/image]

---

## M2 — Complete the first usable Paint Studio

Only start once M1's artwork and rendering approach are satisfactory. This phase is independent of hosting and the historical archive.

---

Implement M2 of `warrior`. Read `PRD.md`, `AGENTS.md`, review the actual M1 code and git status, and preserve the owner-approved mask geometry and working SvelteKit architecture. Do not re-scaffold or replace the SVG design.

### Tasks

1. Complete the serializable studio configuration with independent colors for trunks, armbands, wristbands and tassels. Use the documented defaults. Keep attire separate from the mask's region colors; one color per attire category is enough.
2. Add labeled attire swatches and controls. Reuse accessible color control components where practical. No full-body image and no realistic garment artwork. Do not add left/right selectors, boots or other fields yet.
3. Add Randomize (select colors from the curated palette independently) and Reset All (restore mask and attire defaults). Do not enforce matched colors. Test randomization with an injectable random source or another deterministic method so tests are not flaky.
4. Polish the interface: mask is still the dominant visual, clear separation of paint/attire sections, responsive desktop/mobile layout, accessible labeled controls, visible focus and selected state. Avoid UI libraries. Keep the local page direct and uncluttered.
5. Reuse the template registry and renderer; do not change the accepted geometry. Add/update unit tests for complete configuration defaults, independent attire updates, reset and randomization. Verify previous behaviors still work.
6. Update README and run unit tests, Svelte check, build and any configured lint checks. Browser smoke-test if available; report any checks not performed.

### Acceptance criteria

- All three paint colors plus all four attire colors can be edited independently.
- Attire changes update swatches, not the mask. Face paint changes do not silently change attire.
- Randomize produces valid colors; Reset All restores defaults; no browser refresh or network request required.
- Mask remains visually unchanged from approved M1 geometry except for colors.
- Desktop and mobile layout are usable; tests, checks and static build pass.

Do not implement local storage, sharing, export, additional templates, backend, archive, or hosting. Report changes, checks, limitations and suggested commit message. Do not commit. Stop after M2.

---

## Future milestones — intentionally not implementation prompts yet

- **M3:** Research-driven template variations, shareable versioned configuration URLs, local saves, optional SVG/PNG export. Decide on serialization only after the first two templates establish what really varies. Include validation and size limits for untrusted URLs; no raw HTML/SVG from URL data.
- **M4:** Evidence-backed historical archive. Pilot a few well-documented PPVs. Separate appearances from observed configurations, model unknowns, and preserve sources and confidence. Reuse the same SVG renderer. Build only after reviewing M3 and agreeing on the archival data model.
- **M5:** Expand coverage, eventually to house shows, based on actual evidence. Public/community workflows remain optional.

## Suggested commit messages (after reviewing each milestone)

- M1: `feat: add configurable SVG face paint preview`
- Artwork refinement: `refine classic face paint SVG geometry`
- M2: `feat: add attire customization and paint studio controls`
