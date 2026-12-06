# warrior — Codex implementation prompts

Use one prompt at a time in the `warrior` repository. Read the prior milestone's result and run it locally before continuing. M1 and its visual refinement are intentionally separate from the larger studio.

M1 through M2.5 are completed historical milestones; the older prompts below are retained as implementation history, not instructions to revert current functionality. Start with M3a.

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

## M3a — Configuration serialization and shareable URLs

Implement only M3a of `warrior`. Read the current `PRD.md`, `AGENTS.md`, existing code and git status. M2.5 is complete and owner-approved. The goal is to make every complete look reproducible from a self-contained URL and establish a reusable JSON serialization boundary for the eventual historical archive.

### Tasks

1. Inspect the actual schema-version-2 model, outline support, template registry and validation. Preserve `classic-3` version 2, all approved SVG geometry, stable region IDs, default values, ordered attire arrays and existing controls. Reconcile any discrepancy between documentation and implementation explicitly; do not silently change the model.
2. Add a small framework-independent serialization module (or extend equivalent existing code). Validate unknown input and return typed success/error results. Serialize deterministic readable JSON and encode it as unpadded Base64URL of UTF-8 JSON. Decode and validate before applying any data. Follow PRD §4.3 for canonicalization, bounds, exact template version resolution and validation rules. No custom positional encoding, compression, encryption or additional dependencies. Do not store SVG or UI state in the payload.
3. Implement `/?look=<payload>` with the existing root route, respecting current origin and deployment base path. Restore valid configurations atomically on initial client load and when the look parameter changes through browser navigation. Preserve static prerender and SSR compatibility; do not read request query parameters during prerender or disable SSR. Reconcile active editor selections after restoration. No look means defaults; invalid/unsupported/oversized or duplicate look parameters mean defaults and a concise nonblocking explanation. Do not silently substitute colors or versions, partially restore data, or rewrite an invalid URL.
4. Add a compact accessible Copy link action alongside existing global actions. Build the link from the live configuration, not the incoming URL. Use clipboard APIs with truthful feedback and a selectable manual-copy fallback. Keep the original address bar unchanged on edits and on copy; no automatic history entries. Refresh restores the linked snapshot, not unsaved changes. Reset All remains an editor action and a subsequent copy shares the reset state. Explain this snapshot behavior in the README and make it clear in the UI where needed.
5. Maintain existing desktop/mobile layout, all paint and outline controls, attire add/remove (including empty lists), Randomize and Reset All. Do not truncate configurations that exceed sharing limits; report the issue without losing edits. Keep controls compact and keyboard/touch accessible.
6. Add focused tests for deterministic JSON/payload output, round-trip equality after hex normalization, all outline states, ordered/empty/repeated attire values, arbitrary region counts via fixtures, malformed encoding/UTF-8/JSON, invalid colors/outline values, missing/extra fields, unsupported schema/template versions and bounds. Test that decoded data is independent of defaults and inputs. Verify invalid links cannot inject markup or mutate trusted objects.
7. Browser smoke-test a customized look copied into a fresh session, refresh, same-route/back/forward navigation, edits followed by a new copy, Reset All, invalid URLs, clipboard fallback, and desktop/mobile layouts. Check static build behavior if tooling permits. Run unit tests, Svelte checks, production build and configured lint. Explicitly report checks not performed.
8. Update README with the format, versioning policy, validation limits, snapshot behavior, localhost limitation and examples generated by the implemented codec. Preserve M2.5 documentation. Do not add historical records or invent verified appearances.

### Acceptance criteria

- A copied URL opened in a fresh browser reproduces every configuration value, including the outline and multiple or empty attire lists.
- Links are deterministic for semantically equivalent normalized configurations; paint key order does not affect the result.
- Direct opening and refresh work on the static root route without a backend or local storage.
- Invalid or unsupported links produce a controlled explanation and usable defaults; no partial application or silent version substitution.
- Editing a loaded look does not alter its original URL; copying creates a snapshot of the edited state.
- Existing geometry, configuration semantics, responsive layout and editing behavior remain intact.
- Tests, Svelte checks and production build pass; browser validation results and limitations are reported.

Do not implement M3b, M3c, local storage, image export, archive, accounts, hosting or deployment. At completion summarize files changed, codec/API decisions, test results, any documentation discrepancies, and suggested commit message. Do not commit or push. Stop after M3a.

---

## Future milestones — intentionally not implementation prompts yet

- **M3b:** Research-driven template variations and template selection. Preserve previously published template ID/version pairs and ensure all templates work with the existing codec. Do not assume fixed region counts.
- **M3c:** Local saved looks using the same validated configuration objects; optional SVG/PNG export if useful. No accounts or backend.
- **M4:** Evidence-backed historical archive. Pilot a few well-documented PPVs. Separate appearances from observed configurations, model unknowns, and preserve sources and confidence. Reuse the same SVG renderer and applicable validation. Build only after agreeing on the archival data model.
- **M5:** Expand coverage, eventually to house shows, based on actual evidence. Public/community workflows remain optional.

## Suggested commit messages (after reviewing each milestone)

- M1: `feat: add configurable SVG face paint preview`
- Artwork refinement: `refine classic face paint SVG geometry`
- M2: `feat: add attire customization and paint studio controls`

- M2.5: `feat: streamline studio controls and responsive layout`
- M3a: `feat: add versioned configuration serialization and shareable links`
