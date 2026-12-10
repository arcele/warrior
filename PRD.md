# WarriorMask — Product Requirements Document

**Status:** M3.5 complete; M4a Collection & Research Workspace implemented

- **Repository:** `warrior`
- **Intended production origin:** `https://warriormask.com`
- **Tagline:** Iconic looks. Endless possibilities.
- **Product type:** Local-first, unofficial fan project
- **Primary goal:** Make Ultimate Warrior's distinctive face paint configurations easy to create, visualize and eventually document historically.

## 1. Vision

Build a face paint studio with a deliberately narrow visual focus: the recognizable, standalone face paint mask, not a realistic head or a full wrestler. The same rendering and configuration model will eventually support a chronological, evidence-based archive of actual appearances.

The studio is useful in its own right. The archive is the longer-term collecting and research project. This is a passion project. Hosting, audience growth, and monetization are outside the branding milestone.

## 2. Product principles

- The quality and recognizability of the SVG geometry matter more than feature count.
- Color changes are immediate; no image generation or network calls are needed.
- Ring attire is represented by labeled color swatches, not full-body artwork.
- Historical accuracy is an eventual research goal, not a claim made about prototype artwork or default palettes.
- Keep source code, configuration data and artwork separable and easy to revise.
- Prefer incremental, inspectable changes over an elaborate architecture.

## 3. MVP: Paint Studio

### 3.1 Visual preview

- A large standalone SVG face paint graphic is the centerpiece. No portrait, eyes with pupils, hair, skin-colored face, torso or action figure.
- Use a stable coordinate system. The reference-based redraw uses a square `viewBox="0 0 400 400"`.
- Preserve characteristic outer silhouette, angular forehead/brow contours, eye openings and descending cheek extensions. Exact contours must be reviewed against reference images selected by the owner; these are design goals, not a definitive anatomical description of every historical design.
- Eye openings and areas outside the paint are transparent. A preview background is a UI choice, not baked into the graphic.
- The studio has one editable template, `classic-3`. Version 2 replaces the original three-region prototype with a four-layer redraw of the owner-supplied reference. The center crest ends in a full point, and the owner approved the geometry for M2.
- Independently configurable regions have clear boundaries and stable IDs. The optional outline traces the outer silhouette with an independent color. The studio defaults to the maximum outline thickness (5, or 9 visible SVG units) in `#17171B`; the approved path geometry and transparent eye openings are preserved. The favicon and header image remain unoutlined.
- Prefer nested/compound paths or explicit masks/clips as needed; all fills must derive from the selected configuration. SVG artwork should scale cleanly from a thumbnail to a large preview.
- Future designs may be asymmetric, contain separate patches or stripes, or use a different number of regions. Do not require every template to have three regions or bilateral symmetry.

### 3.2 Color controls

- One independently editable color per active template region; the current display labels are Outer border, Second Layer, Third Layer, and Center.
- One shared editor provides a quick color palette, native color picker, and hex input for the selected paint region, outline, or attire swatch. The Outline editor also sets its thickness on a 0–5 scale, with a maximum visible width of 9 SVG units.
- Starting palette (illustrative, not historically calibrated): lime `#A4EF20`, pink `#FF319F`, yellow `#FFE52B`, orange `#FF831D`, red `#E63138`, blue `#287BFF`, cyan `#25D6E7`, purple `#913FDC`, white `#FFFFFF`, black `#17171B`, and neon mint `#3BFF9B`. The final swatch uses the legacy peach value `#EAC0A8`, labeled Transparent for face paint and Peach for attire. In mask previews it cuts out the selected band, including paint layers behind it. Later paint layers remain visible. An outline with that value is hidden.
- The owner-approved default mask palette matches the favicon: orange Outer border `#FF831D`, hot pink Second Layer `#FF319F`, lime Third Layer `#A4EF20`, and near-black Center `#17171B`. The studio mask defaults to a maximum-width `#17171B` outline; the favicon and header image remain unoutlined. Initial load and Reset All use this palette; existing shared looks retain their saved colors. Reset All also restores the existing attire defaults.
- Randomize draws independently from the palette for each paint region, existing attire swatch, and any enabled outline. The outline thickness stays the same.
- Do not enforce matching colors or prevent repeated colors.

### 3.3 Attire controls (M2)

- Trunks, wristbands, tassels, and kneepads each have an ordered list of editable color swatches.
- Users can add and remove individual swatches, including the last swatch in a category. Attire colors are separate from the face paint.
- No full-body preview. No requirement to depict the garments realistically.
- Reset All restores pink trunks, yellow wristbands, cyan tassels, and empty kneepads. The first kneepad swatch starts black.
- Later, only if historical research requires it, expand to left/right, patterns, boots, or entrance attire.

### 3.4 UI

- `/` opens the studio directly. Its compact header pairs the approved favicon artwork with the WarriorMask wordmark and tagline.
- Desktop uses a centered, width-constrained workspace. A square, height-aware mask preview and current attire swatches sit to the left of the editor. The default configuration in either tab fits a typical laptop viewport.
- Tablet and phone layouts stack a smaller square preview and current attire swatches above the editor. The two-column region selector, touch-sized palette, and wrapping attire swatch rows use normal document scrolling. The selected attire row includes a shortcut to the shared editor on stacked layouts.
- The editor opens on Face paint and also offers a Ring attire tab. Tabs remember their selections in UI state. Both use one shared editor with a palette, native picker, and hex field. Randomize and Reset All are grouped in the header and apply across both tabs.
- Use dark controls and a mid-tone neutral preview surface so light and dark paint colors are visible. Use native CSS.
- Use semantic controls, visible focus, text labels, adequate contrast and sufficiently large touch targets. Selected colors should not be indicated by color alone.
- No dead navigation, fake archive content, account features, or promotional sections.

### 3.5 Shareable configurations (M3a)

- Add a compact **Copy link** action alongside Randomize and Reset All. A copied link is a self-contained snapshot of the current complete configuration. No server, account, database or browser storage is required.
- Keep the current root route. Use `/?look=<payload>` where payload is unpadded Base64URL of compact UTF-8 JSON representing the existing schema-versioned StudioConfiguration. Use the current origin and deployment base path; never hardcode localhost or a production domain. The decoder also accepts previously shared links with formatted JSON. The URL transport is not the archival storage format.
- Opening a valid link in a fresh browser restores the exact configuration, including template ID/version, all paint colors, optional outline color and size (including zero), and ordered attire lists (including empty lists and duplicates). Transient editor state is not serialized.
- Use explicit sharing rather than updating the address bar on every edit: Copy link builds the URL from the live configuration, copies it, and provides a concise success message only after clipboard success. If copying is unavailable or fails, expose a selectable URL for manual copying. Opening or editing a shared look does not overwrite the original URL; refreshing restores the linked snapshot. Reset All changes the editor only; copying afterward shares the reset configuration. Browser back/forward and same-route URL navigation restore the corresponding snapshot when the look parameter changes.
- The default route without a look parameter opens the existing defaults. A malformed, oversized, unsupported or unknown look opens defaults with a nonblocking explanation; no partial restoration, silent substitution, crash or automatic URL rewrite. A duplicate look parameter is invalid.
- Keep the compact responsive studio and accessible controls. Localhost links work only where the app is reachable; deployment is not part of this milestone.

### 3.6 Historical research dataset (M3.5)

- Local, version-controlled JSON at `data/archive/events/YYYY/<event-id>.json`, one file per event. Archive schema version 1 is independent of studio schema version 2.
- Seed the owner's 25-event inventory as 26 distinct appearances and initial looks, including two separate Survivor Series 1990 matches. The 1988 Royal Rumble is a televised special, dark matches remain explicitly non-televised appearances at PPV events, and SummerSlam 1992 has separate event/broadcast dates.
- Events may contain multiple appearances and looks. Optional metadata stays omitted when unresearched. All seed reconstructions are null; no paint, attire, venue, image, or timestamp is invented.
- Framework-independent contracts and validation separate incomplete historical observations from nullable, complete StudioConfiguration reconstructions. Attire null means unknown, an empty array means confirmed absent, and individual colors may also be unknown.
- References at event, appearance, and look scope distinguish documentary event-history claims from visual evidence. Scoped verification and research status remain manual judgments. Record assumptions separately; a studio reconstruction is never automatically historical evidence.
- Local `archive:import` accepts a full studio URL or encoded look through the existing M3a codec and exact registry, writes canonical JSON to an existing look, preserves research metadata, requires explicit overwrite, and leaves the imported look unverified. Invalid inputs must not modify records. `archive:validate` is read-only.
- External sources are links only. Authorized private owner-provided assets belong in Git-ignored `data/archive/private/`, outside production assets. No automatic downloading, image scraping, or invented attribution.
- No public archive/timeline UI, new templates, database, backend, browser storage, or changes to studio/share-link behavior in M3.5. Dataset adapters remain outside frontend imports.

### 3.7 Collection & Research Workspace (M4a)

- Add compact navigation between the existing studio, `/collection`, and `/gallery`, with the collection and editing tools enabled by the centralized build-time `VITE_RESEARCH_MODE` flag. Event/appearance/look selection uses stable query identifiers and static-compatible views, without production API routes.
- Derive event/appearance/look progress, year summaries, chronological ordering, search and research filters from the existing JSON. Distinguish local available images, external image sources, explicitly identified visual leads and documentary citations through the backward-compatible optional reference `visualKind` field. Documentary citations alone never qualify as visual evidence.
- Reuse the existing studio and SVG renderer in historical context. Unknown looks start from clearly labeled defaults, not historical evidence. Show references beside the editor on wider screens and stack on mobile. Support notes, explicit verification changes, reference metadata editing, additional looks, overwrite acknowledgment and unsaved-draft warnings.
- Direct local persistence requires the separate `WARRIOR_LOCAL_RESEARCH` flag, a Vite development server, validated loopback/same-origin requests and identifiers, bounded JSON requests, full archive/configuration validation, expected content revisions, and the existing atomic writer with exclusive locking. No arbitrary filesystem API, uploads, remote fetching, production write service, database or authentication is added.
- Serve only referenced, type/size/path-checked owner-provided private images from the local service. Keep private assets out of Git/static files and deny direct Vite HTTP access to the archive directory.
- Enabled static builds omit all research notes, assumptions and local-image references. They offer validated event JSON download/copy with explicit export-only feedback; exports must be merged after review to preserve private metadata. The UI flag is not an authorization boundary. With research mode off, static builds publish only saved looks with appearance research and look verification both partial or verified. The public projection contains the event and appearance display fields and omits notes, references, observations, and assumptions.
- The gallery uses only saved reconstructed looks, with masks, attire, historical context and verification shown independently. Multiple distinct looks remain separate. Local saves update shared UI state immediately; unpersisted static session drafts do not enter the saved gallery.
- Gallery cards link to a read-only event and appearance view in either mode. Research mode also offers a separate edit link. Experimenting opens the ordinary studio with the saved paint, outline and attire in a standalone look URL. The larger public historical timeline, additional templates, structured observation-editing UI, authorization, automated research and deployment changes remain later work.

## 4. Technical decisions

- SvelteKit + Svelte 5 + TypeScript + Vite, npm.
- Use contemporary compatible stable versions for the installed Node runtime; inspect the official scaffold and do not blindly pin versions. Document the tested Node version.
- Svelte 5 native reactivity for UI state; plain CSS with custom properties.
- Inline SVG rendered from plain TypeScript template definitions. No Canvas, WebGL, raster overlays or graphics libraries for MVP.
- Use SvelteKit static adapter and prerender the initial route; preserve SSR compatibility. Do not disable SSR just to access browser APIs.
- No database, server API, authentication, analytics, environment secrets or hosting integrations.
- Vitest for unit tests; Svelte type checks and production build must pass. Use browser smoke testing if available, and explicitly report if not performed.
- Keep lockfile and README. Add ESLint/Prettier if supported by the chosen scaffold without expanding scope.

### 4.1 Suggested structure (adapt to actual scaffold)

```text
src/
  lib/
    core/
      models.ts           # Pure configuration/template contracts
      configuration.ts    # Defaults, immutable updates, validation
      palette.ts          # Named color options
      serialization.ts    # M3a: validated JSON and URL payload codec
    templates/
      classic-3.ts        # Editable original SVG geometry
      index.ts            # Registry of available templates
    components/
      PaintMask.svelte    # Render data + colors, no editor state
      ColorControl.svelte
      PaintStudio.svelte  # M2, when extraction is useful
  routes/
    +layout.ts            # Prerender options if appropriate
    +page.svelte
```

Keep Svelte imports out of `core/` and `templates/`. Do not create packages, a monorepo, a plugin system, an abstract rendering engine or empty future directories. `PaintMask` is the Svelte adapter; the template and color data are portable.

### 4.2 Initial data contracts

These examples illustrate the desired boundaries. Codex may choose equivalent types but must preserve the semantics.

```ts
type HexColor = string; // Validate #RRGGBB at boundaries; not intrinsically safe.

type PaintRegion = {
  id: string;
  label: string;
  defaultColor: HexColor;
};

type PaintPath = {
  regionId: string;
  d: string;
  fillRule?: 'nonzero' | 'evenodd';
};

type PaintTemplate = {
  id: string;
  label: string;
  version: number;
  viewBox: string;
  regions: readonly PaintRegion[];
  paths: readonly PaintPath[]; // Ordered back to front.
  outlineRegionId?: string;
  // Add explicit cutout/clip geometry if required by actual artwork.
};

type AttireColors = {
  trunks: readonly HexColor[];
  wristbands: readonly HexColor[];
  tassels: readonly HexColor[];
  kneepads: readonly HexColor[];
};

type StudioConfiguration = {
  schemaVersion: 2;
  templateId: string;
  templateVersion: number;
  paint: Record<string, HexColor>;
  outline?: { color: HexColor; size: number };
  attire: AttireColors;
};
```

A region can own multiple paths. Paths can overlap when necessary; ensure transparent negative spaces remain transparent through all layers. Geometry belongs to the versioned template, not each configuration. Validate known region IDs, known template IDs/versions and six-digit hex colors. Treat configs as serializable plain data, with no DOM references. A visual template revision that changes interpretation of existing saved data should receive a new version; during M1 before persistence, ordinary art iteration does not need to preserve draft versions.

### 4.3 Serialization and compatibility (M3a)

- Reuse the existing runtime contracts and template registry. Keep schema version 2 unless inspection uncovers an actual incompatible change that requires owner review; do not invent new region IDs or change approved geometry. Resolve templates by exact ID and version, not latest version. Retain any published template versions when introducing future revisions.
- Provide small framework-independent functions for validating unknown JSON data, serializing/deserializing the complete configuration, and encoding/decoding URL payloads. Return a typed success/error result for untrusted input. Keep DOM, Svelte and clipboard concerns outside core. Use readable JSON objects in future archive files, never Base64URL as the primary storage model.
- Produce deterministic JSON with explicit field order and stable paint-region ordering; normalize valid hex colors to uppercase. Preserve attire order, duplicates, empty arrays, and the distinction between absent outline and a present zero-size outline. Do not serialize invalid drafts, UI selections, SVG markup or executable data. Round-trip equality is semantic after hex normalization.
- Validate object shapes, supported schema and exact template version, required paint keys and no unknown paint keys, six-digit hex strings, all attire arrays, optional outline support/color and finite size within the existing 0–5 scale and implemented step rules. Reject unexpected fields for the supported schema and rebuild trusted plain objects from validated data rather than merging arbitrary input. Reject malformed Base64URL, invalid UTF-8/JSON and unsupported versions with controlled errors. Do not silently migrate unknown versions. Earlier schema 2 configurations restore with any armbands dropped and any missing kneepads list set to empty.
- Initial defensive bounds: 8,192 characters for the encoded payload, 6,144 UTF-8 bytes for JSON, and 64 swatches per attire category. Check bounds before expensive processing and during validation. These are proposed engineering limits, not historical constraints. Do not truncate existing configurations: if a configuration exceeds a sharing limit, preserve it in the editor and explain why the link cannot be generated. No need to alter existing attire editing limits.
- Preserve prerendering and SSR: read the browser query only in an appropriate client lifecycle or navigation integration, never during static prerender. Apply a decoded look atomically, reconcile transient selections, and avoid a misleading default-preview flash where practical. Keep the static root route and avoid server endpoints. Use standard platform APIs and no new dependency solely for encoding.
- Unit tests cover deterministic output, round trips, custom colors, zero/absent/enabled outlines, ordered/repeated/empty attire lists, variable template region counts using test fixtures, unknown schema/template/version, missing/extra fields, malformed encoding/JSON, invalid values and size limits. Browser checks cover direct opening, refresh, copy/fallback, edit and recopy, reset, malformed links, navigation, and desktop/mobile layout. Test the static build as well as dev mode where available.

## 5. Development milestones

| Milestone | Deliverable | Exit condition |
|---|---|---|
| M1 — SVG proof of concept | Scaffold, one mask template, three independent colors, palette/custom color inputs, reset, tests | Owner can review the shape at multiple sizes and change each region independently; checks and build pass |
| M1 refinement — artwork | Iterative corrections from owner-supplied references | Owner approves recognizable silhouette, eyes, cheek extensions and region boundaries |
| M2 — Paint Studio | Attire swatches, reusable controls, randomization, responsive UI | Full configuration editable; owner accepts usability; no visual regressions |
| M2.5 — Studio usability refinement | Compact desktop layout, contextual color editor, and responsive polish | Default studio fits laptop viewports and remains usable on tablet and phone widths |
| M3a — Serialization and shareable URLs | Validated JSON codec, self-contained versioned links, copy/fallback and link restoration | Complete configurations round-trip and open correctly in fresh sessions; invalid inputs handled safely |
| M3.5 — Historical research dataset | Validated event JSON, incomplete observations, scoped evidence, local reconstruction import | All 25 events validate; imports preserve metadata and require explicit overwrite; no public UI |
| M3b — Additional templates | Reference-justified template variations and selection | Existing shared looks remain reproducible; new templates work with the same codec and renderer |
| M3c — Saved looks | Local saved configurations; image export only if useful | Saved configurations reopen reliably without changing their meaning |
| M4a — Collection & Research Workspace | Opt-in local collection, references, studio save workflow and static export fallback | Real JSON saves, stale-write protection, private-data exclusion and gallery flow pass checks |
| Pre-production branding | WarriorMask identity, favicon and social assets, prerendered metadata and indexing controls | Studio and gallery retain existing workflows, preview and research builds carry `noindex`, and the public production build can opt into indexing |
| M4b — Public historical archive | Evidence-backed appearance records, gallery, event detail, studio integration | A small manually researched pilot works end-to-end before bulk research |
| M5 — Expanded archive | More televised matches and eventually house shows | Incremental coverage and documented uncertainty, not artificial completeness |

M1, artwork refinement, M2, M2.5, and M3a are complete. M3.5 established the local research dataset; M4a adds the opt-in research collection and gallery. Additional templates and a larger public-facing archive/timeline remain separate milestones requiring owner approval.

## 6. Historical archive (M3.5 dataset and M4a research workspace; public timeline remains future work)

Begin with a small set of WWF PPVs in the late 1980s/early 1990s, then televised appearances and eventually house shows with reliable photographs. Do not seed mock historical facts or imply completeness. Distinguish an event's actual date from its broadcast date. An event can contain multiple appearances or segments, and a configuration can recur on different dates.

Separate entities:

- **Appearance:** stable ID, event date, optional broadcast date, promotion, event/venue, opponent or segment (when known).
- **Observed configuration:** template ID/version when identified, per-region colors, attire observations, notes. Historical unknown values must be representable as unknown, never silently replaced by default colors. Studio configurations remain fully specified; converting a partial historical observation to a studio preset must clearly identify any assumed colors.
- **Evidence:** source URL/title, source type, timestamp or page if applicable, observation notes, confidence, and date accessed. Attach evidence to particular observations when appropriate.

Verification levels may be verified, partial, unverified or undocumented, with field-level uncertainty when needed. Older broadcast lighting and color shifts mean a hex value is often an approximation. Preserve evidence and uncertainty rather than inventing precision.

Keep data in version-controlled JSON initially. The archive must reuse the same mask renderer and applicable M3a validation/serialization logic; avoid duplicating artwork per appearance. Complete studio presets may use StudioConfiguration directly, but partial historical observations remain a separate model. Appearance metadata and evidence do not belong in shared studio URL payloads.

## 7. Artwork, references and rights

A possible starting reference gallery is WWE's [The Many Faces of the Ultimate Warrior](https://www.wwe.com/superstars/ultimatewarrior/the-many-faces-of-ultimate-warrior-photos). The owner may supply local reference images or direct links for individual design reviews. References are for study, not automatic permission to redistribute. Do not download, commit, hotlink, scrape or embed third-party media without explicit owner approval and appropriate rights. Original SVG artwork should be kept distinct from reference photographs. Do not claim official affiliation, historical verification or ownership of third-party branding. Any eventual public launch requires a separate review of rights in the likeness, design, branding and imagery.

## 8. Out of scope for now

Full-body/portrait artwork; user-drawn paths or an in-app SVG editor; accounts; public galleries; community submissions; automated archival research or scraping; backend; database; monetization; domain registration; hosting configuration; SEO campaigns; mobile native applications; arbitrary future-proofing.

## 9. Acceptance and workflow

At each milestone, run the repository's unit tests, Svelte checks and production build. Report commands/results, files changed, remaining limitations and suggested next step. Do not declare the mask historically accurate based on automated tests. The owner must approve visual geometry. Do not commit, push, create a remote or deploy unless specifically requested.
