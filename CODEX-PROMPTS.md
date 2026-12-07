# warrior — Codex implementation prompts

Use one prompt at a time in the `warrior` repository. Read the prior milestone's result and run it locally before continuing. M1 and its visual refinement are intentionally separate from the larger studio.

M1 through M3a are completed historical milestones; the older prompts below are retained as implementation history, not instructions to revert current functionality. M3.5 establishes the local historical research dataset before additional templates or public archive UI.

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

## M3.5 — Establish the historical research dataset

We are continuing development of `warrior`, our Ultimate Warrior face paint studio and eventual historical appearance archive.

The studio now supports versioned configurations and shareable URLs. Before building the historical timeline UI or introducing additional SVG templates, we want to establish a local, version-controlled dataset of known historical appearances.

Read `PRD.md`, `AGENTS.md`, `CODEX-PROMPTS.md`, and the existing implementation before making changes.

### Objectives

- Establish an extensible, file-based historical dataset.
- Populate it with our initial list of known PPV appearances and selected related events.
- Support recording the face paint and ring attire configuration for each appearance.
- Support importing configurations generated by the existing studio's shareable URLs.
- Preserve photographic, video, and documentary research references.
- Allow incomplete research without inventing historical configurations.
- Do not build the public archive or timeline UI yet.

### 1. Storage architecture

Create a directory structure similar to:

```
data/
  archive/
    README.md
    events/
      1988/
      1989/
      1990/
      1991/
      1992/
      1996/
      1998/
      2014/
```

Use one human-readable, consistently formatted JSON file per event, organized by event year.

Use stable event IDs and filenames such as:

```
1990-04-01-wrestlemania-vi.json
```

Do not use a database, server API, browser storage, or external service.

### 2. Historical data model

Establish framework-independent TypeScript contracts and validation for the historical dataset.

Adapt names and file locations to the existing architecture.

An event should support:

- Archive schema version, independent of StudioConfiguration schemaVersion.
- Stable unique event ID.
- Event name.
- Actual event date, using YYYY-MM-DD without timezone conversion.
- Optional broadcast date.
- Promotion, such as WWF, WWE, WCW.
- Event type: PPV, television, house show, special event, or other.
- Optional venue and geographic location.
- Event-level documentary references.
- One or more individual appearances.
- Optional research notes.

An appearance should support:

- Stable ID within its event.
- Appearance type: match, interview, promo, posedown, run-in, ceremonial appearance, or other.
- Human-readable description.
- Opponent or participants when known.
- Whether the appearance was televised, dark, or unknown.
- Research status.
- One or more observed looks.
- Appearance-specific research references and notes.

A look should support:

- Stable ID within its appearance.
- Optional description, such as entrance, backstage interview, or ring attire.
- A nullable StudioConfiguration representing a reconstructed look.
- Separate historical observations capable of representing unknown paint colors, outline settings, or attire colors.
- Verification or confidence status.
- Research references.
- Notes identifying estimated or assumed values.

Multiple appearances at one event may use different looks. Do not assume one appearance per event or one look per appearance.

Distinguish unknown attire colors from attire confirmed to be absent. An empty array in an observed attire field must not automatically mean the historical evidence is missing.

### 3. Configuration integration

Reuse our existing M3a serialization, deserialization, validation, and template registry.

Do not invent an alternative configuration format or duplicate the existing URL codec.

The authoritative reconstructed configuration stored in an archive record should be the decoded, validated StudioConfiguration JSON object, not a localhost URL or encoded query string.

Preserve all existing configuration properties:

- Schema version.
- Template ID.
- Template version.
- All independently editable paint regions.
- Outline color and thickness.
- Ordered attire swatch arrays.
- Empty attire categories.
- Repeated colors.

Provide a way to import either the full shareable studio URL or its encoded configuration value.

Never include transient UI state in the archive configuration.

Do not silently substitute defaults when decoding invalid configurations or unsupported template versions.

A reconstructed studio configuration is not automatically verified historical evidence. If a fully specified reconstruction contains assumed colors, preserve those assumptions separately.

An event or appearance may exist without any reconstructed configuration.

### 4. Local research workflow

Provide a small local command-line utility or npm script for attaching a reconstructed configuration to an existing appearance/look.

An example invocation could be:

```
npm run archive:import -- \
  --event 1990-04-01-wrestlemania-vi \
  --appearance main-event \
  --look ring-attire \
  --url '<shareable-studio-url>'
```

Use the actual existing M3a query parameter and codec.

Support passing the encoded configuration directly as an alternative to the full URL.

The utility should:

- Locate the existing event, appearance, and look by ID.
- Decode and validate the supplied configuration.
- Display actionable errors for invalid input.
- Write the decoded configuration to the appropriate JSON record.
- Preserve existing references, observations, and notes.
- Require an explicit overwrite flag before replacing an existing reconstruction.
- Avoid writing anything if validation fails.
- Never automatically mark a reconstruction as historically verified.

Use existing development tooling where practical. Avoid introducing unnecessary dependencies solely to implement this utility.

Provide a separate read-only archive validation command, such as `npm run archive:validate`.

### 5. Research references

Support references at event, appearance, and look level.

Each reference should support:

- Stable reference ID.
- Reference type: photo, screenshot, video, webpage, event-results, magazine, or other.
- Title or description.
- Optional source URL.
- Optional direct image URL, when legitimately available.
- Optional local image path for owner-provided research material.
- Optional video timestamp or printed page number.
- Optional photographer, publisher, or copyright credit.
- Optional date accessed.
- Verification status.
- Research notes.

Reference photographs and screenshots should not be confused with our original SVG artwork.

Store external source links initially. Do not download, scrape, hotlink, embed, or commit third-party photographs without explicit owner approval and appropriate rights.

Support private local reference images supplied by the owner. Keep private research assets excluded from Git and production builds.

Do not create broken placeholder image files.

Do not claim to have inspected an image or video unless it was actually inspected.

### 6. Initial seed dataset

Create records for the following known events and appearances. Treat this as an initial research inventory, not a complete career chronology.

| Date | Promotion | Event | Appearance |
|---|---|---|---|
| 1988-01-24 | WWF | Royal Rumble | Royal Rumble match; televised special, not PPV |
| 1988-03-27 | WWF | WrestleMania IV | Hercules |
| 1988-08-29 | WWF | SummerSlam | Honky Tonk Man |
| 1988-11-24 | WWF | Survivor Series | Elimination match |
| 1989-01-15 | WWF | Royal Rumble | Super Posedown with Rick Rude |
| 1989-04-02 | WWF | WrestleMania V | Rick Rude |
| 1989-08-28 | WWF | SummerSlam | Rick Rude |
| 1989-11-23 | WWF | Survivor Series | Elimination match |
| 1989-12-27 | WWF | No Holds Barred: The Match/The Movie | Dino Bravo; dark match |
| 1990-01-21 | WWF | Royal Rumble | Royal Rumble match |
| 1990-04-01 | WWF | WrestleMania VI | Hulk Hogan |
| 1990-08-27 | WWF | SummerSlam | Rick Rude; steel cage match |
| 1990-11-22 | WWF | Survivor Series | Elimination match and Grand Finale Match of Survival; separate appearances |
| 1991-01-19 | WWF | Royal Rumble | Sgt. Slaughter |
| 1991-03-24 | WWF | WrestleMania VII | Randy Savage; retirement match |
| 1991-08-26 | WWF | SummerSlam | With Hulk Hogan against Sgt. Slaughter, Col. Mustafa, and Gen. Adnan |
| 1992-04-05 | WWF | WrestleMania VIII | Surprise return following Hogan vs. Sid Justice |
| 1992-08-29 | WWF | SummerSlam | Randy Savage; broadcast date 1992-08-31 |
| 1996-03-31 | WWF | WrestleMania XII | Hunter Hearst Helmsley |
| 1996-04-28 | WWF | In Your House 7: Good Friends, Better Enemies | Goldust |
| 1996-05-26 | WWF | In Your House 8: Beware of Dog | Owen Hart; dark match |
| 1996-06-23 | WWF | King of the Ring | Jerry Lawler |
| 1998-09-13 | WCW | Fall Brawl | Three-team WarGames match |
| 1998-10-25 | WCW | Halloween Havoc | Hollywood Hogan |
| 2014-04-06 | WWE | WrestleMania XXX | Hall of Fame class recognition; ceremonial appearance |

Seed all 25 event records.

Use separate appearance records for Warrior's two Survivor Series 1990 matches.

Represent the dark matches as appearances at PPV events, but explicitly identify their non-televised status.

Use null or omitted values for details that have not been researched. Do not invent venues, participants, timestamps, photographs, paint colors, or accessory colors.

All reconstructed configurations should initially be null unless the owner has already supplied a corresponding verified configuration.

### 7. Initial research references

Attach the following previously identified research leads to their corresponding events or appearances.

These links are research leads, not automatic confirmation of historical paint colors or photo attribution.

#### SummerSlam 1988

Photographic reference:

https://www.imdb.com/title/tt0276539/mediaviewer/rm1028671488

Notes: Candidate photograph from SummerSlam 1988. Confirm attribution and visual details against footage.

#### SummerSlam 1989

Possible photographic reference:

https://prowrestlingstories.com/pro-wrestling-stories/rick-rude-wrestling-legacy-tragic-end/

Notes: Contains relevant Rick Rude and Ultimate Warrior imagery. Exact event attribution requires verification. Do not treat the photograph as confirmed SummerSlam evidence yet.

#### Royal Rumble 1990

Event review and screenshots:

https://arnoldfurious.com/wwf-royal-rumble-1990-1-21-90-review

Notes: Candidate screenshots for studying Warrior's appearance during the Royal Rumble match.

#### WrestleMania VI

Official WWE match coverage:

https://www.wwe.com/shows/wrestlemania/6/mainevent

Notes: Official event-specific reference. Seek a clear front-facing frame for paint reconstruction.

#### SummerSlam 1990

Candidate archival interview footage:

https://www.dailymotion.com/video/x3lwmlr

Notes: Review the footage and confirm event attribution before reconstructing the look. Record useful timestamps after inspection.

#### Royal Rumble 1991

Promo screenshots and transcript:

https://wrsscreencaps.blogspot.com/2018/06/ultimate-warrior-promo-transcript-and.html

Notes: Candidate reference for Warrior's patriotic paint configuration. Confirm the promo's event date and context.

#### WrestleMania VII

Official WWE ring gear gallery:

https://www.wwe.com/shows/wrestlemania/gallery/wrestlemanias-coolest-ring-gear-photos

Notes: Review for Warrior's face paint and ring attire. Identify the relevant photograph before marking the reference verified.

#### SummerSlam 1992

Official WWE event coverage:

https://www.wwe.com/shows/summerslam/1992

Event and broadcast date reference:

https://en.wikipedia.org/wiki/SummerSlam_(1992)

#### WCW 1998 appearances

Event results:

https://thehistoryofwwe.com/wcw-results-1998/

#### General research resources

Record these in `data/archive/README.md` as shared research resources:

- WWE photo gallery: https://www.wwe.com/superstars/ultimatewarrior/the-many-faces-of-ultimate-warrior-photos
- Cagematch: https://www.cagematch.net/?id=2&nr=84&page=4
- Online World of Wrestling: https://www.onlineworldofwrestling.com/profile/ultimate-warrior/
- The History of WWE: https://thehistoryofwwe.com/
- Wrestling Figure Database: https://wrestlingfiguredatabase.com/
- Wrestling History: https://legacyofwrestling.com/UltimateWarrior.html

The WWE photo gallery contains general reference imagery that must not be assigned to particular events without supporting evidence.

Action figure designs are secondary research leads, not definitive primary photographic evidence.

Where appropriate, attach documentary event-history references to the seeded records, distinguishing confirmation of participation from confirmation of appearance details.

If links cannot be accessed or verified, retain them as unverified research leads and report the limitation.

### 8. Validation and tests

Implement focused validation and tests covering:

- Unique event IDs.
- Unique appearance IDs within an event.
- Unique look IDs within an appearance.
- Valid calendar dates.
- Valid event and appearance types.
- Optional or unknown historical values.
- Distinction between unknown and absent attire.
- Valid reconstructed StudioConfiguration objects.
- Supported template versions.
- Valid URL import using the existing codec.
- Invalid or unsupported URL rejection.
- Multiple appearances at one event.
- Multiple looks within an appearance.
- Preservation of reference metadata during configuration import.
- Overwrite protection.
- No modification of records after failed validation.

Verify that all initial event records pass archive validation.

### 9. Documentation

Update `PRD.md` to introduce M3.5 as the historical research dataset milestone.

Update `CODEX-PROMPTS.md` with this milestone, preserving earlier completed prompts for historical reference.

Update the archive README with:

- Dataset structure.
- Data model.
- Research status meanings.
- How to add an event.
- How to add an appearance or look.
- How to import a studio configuration.
- How to attach photographic and video references.
- How to handle incomplete evidence and assumed colors.
- How to validate the entire archive.
- Initial research resources.

### 10. Scope constraints

- No database.
- No backend.
- No public archive pages or timeline UI.
- No new mask templates.
- No image downloading or scraping.
- No community submission tools.
- No admin interface.
- No changes to approved SVG geometry.
- No changes to existing studio behavior or shareable URL compatibility.
- No fabricated historical data.

The archive must remain suitable for future consumption by the existing SvelteKit application, but it does not need to be bundled into the frontend yet.

### Completion criteria

- All 25 initial event records exist.
- Survivor Series 1990 contains two distinct appearances.
- Initial reference links are attached with appropriate uncertainty.
- Historical records can exist without completed configurations.
- A studio share URL can be imported into an existing look.
- The decoded configuration is saved as readable JSON.
- Archive validation passes.
- Existing tests, Svelte checks, and production build continue to pass.
- Documentation explains the complete local research workflow.

Run all applicable validation commands, unit tests, type checks, and production builds.

Report the files created or changed, seed dataset counts, commands and results, outstanding research uncertainties, and a suggested commit message.

Do not commit, push, deploy, or proceed to the public archive UI.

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

- M3.5: `feat: establish historical research dataset and reconstruction import`
