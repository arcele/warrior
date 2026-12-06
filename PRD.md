# warrior — Product Requirements Document

**Status:** Initial product direction (v0.1)  
**Repository:** `warrior`  
**Product type:** Local-first, unofficial fan project  
**Primary goal:** Make Ultimate Warrior's distinctive face paint configurations easy to create, visualize and eventually document historically.

## 1. Vision

Build a face paint studio with a deliberately narrow visual focus: the recognizable, standalone face paint mask, not a realistic head or a full wrestler. The same rendering and configuration model will eventually support a chronological, evidence-based archive of actual appearances.

The studio is useful in its own right. The archive is the longer-term collecting and research project. This is a passion project; audience growth, monetization, hosting and domain selection are not current requirements.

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
- Independently configurable regions have clear boundaries and stable IDs. The optional outline traces the outer silhouette with an independent color. The default thickness of zero preserves the approved edge and the eye openings remain transparent.
- Prefer nested/compound paths or explicit masks/clips as needed; all fills must derive from the selected configuration. SVG artwork should scale cleanly from a thumbnail to a large preview.
- Future designs may be asymmetric, contain separate patches or stripes, or use a different number of regions. Do not require every template to have three regions or bilateral symmetry.

### 3.2 Color controls

- One independently editable color per active template region; the current display labels are Outer border, Pink main, Yellow inner, and Black core.
- One shared editor provides a quick color palette, native color picker, and hex input for the selected paint region, outline, or attire swatch. The Outline editor also sets its thickness on a 0–5 scale, with a maximum visible width of 9 SVG units.
- Starting palette (illustrative, not historically calibrated): lime `#A4EF20`, pink `#FF319F`, yellow `#FFE52B`, orange `#FF831D`, red `#E63138`, blue `#287BFF`, cyan `#25D6E7`, purple `#913FDC`, white `#FFFFFF`, black `#17171B`.
- The redraw defaults to peach outer border `#EAC0A8`, pink main `#E25A9A`, yellow inner `#F2E600`, and black core `#000000`. Reset All restores the default paint and attire colors.
- Randomize draws independently from the palette for each paint region, existing attire swatch, and any enabled outline. The outline thickness stays the same.
- Do not enforce matching colors or prevent repeated colors.

### 3.3 Attire controls (M2)

- Trunks, armbands, wristbands, and tassels each have an ordered list of editable color swatches.
- Users can add and remove individual swatches, including the last swatch in a category. Attire colors are separate from the face paint.
- No full-body preview. No requirement to depict the garments realistically.
- Reset All restores one swatch per category: pink trunks, lime armbands, yellow wristbands, and cyan tassels.
- Later, only if historical research requires it, expand to left/right, patterns, boots, knee pads or entrance attire.

### 3.4 UI

- Local page `/` opens the studio directly, with simple `warrior` branding and a short descriptive subtitle.
- Desktop uses a centered, width-constrained workspace. A square, height-aware mask preview and current attire swatches sit to the left of the editor. The default configuration in either tab fits a typical laptop viewport.
- Tablet and phone layouts stack a smaller square preview and current attire swatches above the editor. The two-column region selector, touch-sized palette, and wrapping attire swatch rows use normal document scrolling. The selected attire row includes a shortcut to the shared editor on stacked layouts.
- The editor opens on Face paint and also offers a Ring attire tab. Tabs remember their selections in UI state. Both use one shared editor with a palette, native picker, and hex field. Randomize and Reset All are grouped in the header and apply across both tabs.
- Use dark controls and a mid-tone neutral preview surface so light and dark paint colors are visible. Use native CSS.
- Use semantic controls, visible focus, text labels, adequate contrast and sufficiently large touch targets. Selected colors should not be indicated by color alone.
- No dead navigation, fake archive content, account features, or promotional sections.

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
  armbands: readonly HexColor[];
  wristbands: readonly HexColor[];
  tassels: readonly HexColor[];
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

## 5. Development milestones

| Milestone | Deliverable | Exit condition |
|---|---|---|
| M1 — SVG proof of concept | Scaffold, one mask template, three independent colors, palette/custom color inputs, reset, tests | Owner can review the shape at multiple sizes and change each region independently; checks and build pass |
| M1 refinement — artwork | Iterative corrections from owner-supplied references | Owner approves recognizable silhouette, eyes, cheek extensions and region boundaries |
| M2 — Paint Studio | Attire swatches, reusable controls, randomization, responsive UI | Full configuration editable; owner accepts usability; no visual regressions |
| M2.5 — Studio usability refinement | Compact desktop layout, contextual color editor, and responsive polish | Default studio fits laptop viewports and remains usable on tablet and phone widths |
| M3 — Additional templates and sharing | Second template(s) justified by references, versioned serialization, shareable URLs, local saves; image export if useful | A configuration round-trips reliably and renders consistently; unknown/invalid inputs handled safely |
| M4 — Historical archive | Evidence-backed appearance records, gallery, event detail, studio integration | A small manually researched pilot works end-to-end before bulk research |
| M5 — Expanded archive | More televised matches and eventually house shows | Incremental coverage and documented uncertainty, not artificial completeness |

Only M1 is authorized by the first implementation prompt. M2 assumes M1 artwork review is complete. M3 onward are directional, subject to owner approval.

## 6. Historical archive (future direction, not MVP)

Begin with a small set of WWF PPVs in the late 1980s/early 1990s, then televised appearances and eventually house shows with reliable photographs. Do not seed mock historical facts or imply completeness. Distinguish an event's actual date from its broadcast date. An event can contain multiple appearances or segments, and a configuration can recur on different dates.

Separate entities:

- **Appearance:** stable ID, event date, optional broadcast date, promotion, event/venue, opponent or segment (when known).
- **Observed configuration:** template ID/version when identified, per-region colors, attire observations, notes. Historical unknown values must be representable as unknown, never silently replaced by default colors. Studio configurations remain fully specified; converting a partial historical observation to a studio preset must clearly identify any assumed colors.
- **Evidence:** source URL/title, source type, timestamp or page if applicable, observation notes, confidence, and date accessed. Attach evidence to particular observations when appropriate.

Verification levels may be verified, partial, unverified or undocumented, with field-level uncertainty when needed. Older broadcast lighting and color shifts mean a hex value is often an approximation. Preserve evidence and uncertainty rather than inventing precision.

Keep data in version-controlled JSON initially. The archive must reuse the same mask renderer; avoid duplicating artwork per appearance.

## 7. Artwork, references and rights

A possible starting reference gallery is WWE's [The Many Faces of the Ultimate Warrior](https://www.wwe.com/superstars/ultimatewarrior/the-many-faces-of-ultimate-warrior-photos). The owner may supply local reference images or direct links for individual design reviews. References are for study, not automatic permission to redistribute. Do not download, commit, hotlink, scrape or embed third-party media without explicit owner approval and appropriate rights. Original SVG artwork should be kept distinct from reference photographs. Do not claim official affiliation, historical verification or ownership of third-party branding. Any eventual public launch requires a separate review of rights in the likeness, design, branding and imagery.

## 8. Out of scope for now

Full-body/portrait artwork; user-drawn paths or an in-app SVG editor; accounts; public galleries; community submissions; automated archival research or scraping; backend; database; monetization; domain registration; hosting configuration; SEO campaigns; mobile native applications; arbitrary future-proofing.

## 9. Acceptance and workflow

At each milestone, run the repository's unit tests, Svelte checks and production build. Report commands/results, files changed, remaining limitations and suggested next step. Do not declare the mask historically accurate based on automated tests. The owner must approve visual geometry. Do not commit, push, create a remote or deploy unless specifically requested.
