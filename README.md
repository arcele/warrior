# WarriorMask

**Iconic looks. Endless possibilities.**

WarriorMask is a local-first Ultimate Warrior face paint studio and gallery of
historical reconstructions. Customize a standalone SVG mask with four paint
colors and choose independent colors for trunks, wristbands, tassels, and
kneepads. The repository and npm package are named `warrior`.

## Run locally

Tested with Node.js 22.23.2 and npm 10.9.8. From the repository root:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173/`. In
**Face paint**, select a region to edit. In **Ring attire**, select a swatch from
any category. Select **Outline** in Face paint to color the mask's outer edge and
set its thickness from 0 (off) to 5. The shared editor offers palette colors, a native color picker,
and a six-digit hex input. The last face-paint swatch, **Transparent**, is
marked with a red ×. It uses the existing `#EAC0A8` value so saved looks with
that placeholder render as cutouts. The same value remains peach for attire.
Use the arrow keys, Home, or End to switch tabs
when a tab has focus. Current attire swatches appear beneath the mask at
every screen size. The preview sits beside the editor on desktop and stacks
above it on tablets and phones. Select an attire swatch and use
**Edit color** to jump to the editor on a stacked layout.

**+ Add color** copies the selected swatch in that category, or uses its first
swatch when the selection is elsewhere. Empty categories use their default
color. Kneepads start empty and use black for the first added swatch.
**Remove** deletes the selected swatch. Each category shows its colors in order.

**Randomize** draws a palette color independently for each paint region and
existing attire swatch while keeping each category's swatch count. It also
recolors an enabled outline and keeps its thickness.
**Reset All** restores the default paint colors (orange, hot pink, lime, and near-black)
and the attire defaults (pink trunks, yellow wristbands, cyan
tassels, and empty kneepads). Reset All restores the maximum-width outline (5) in `#17171B` on the studio mask.

## Share a look

**Copy link** takes a snapshot of the current paint, outline, and ordered attire
swatches. If the browser blocks clipboard access, select and copy the URL shown
below the header. Editing, randomizing, or using **Reset All** leaves the address
bar as it was. Copy again to share those edits, or refresh to restore the linked
snapshot. Back and Forward restore the corresponding look when its parameter
changes.

A link is reachable only wherever the same studio is accessible. A
`localhost` link points back to the recipient's own device, so it does not
share your local server. A static deployment can serve these links from its
root or configured base path.

### Format and compatibility

The studio uses `/?look=<payload>`, where the payload is unpadded Base64URL of
compact UTF-8 JSON. Previously shared links with formatted JSON still open.
Readable, indented JSON remains the reusable data format. The codec in
`src/lib/core/serialization.ts` validates unknown input, rebuilds plain
configuration objects, and writes fields and paint keys in deterministic order.
It normalizes hex to uppercase and preserves empty lists, repeated swatches,
list order, and the difference between an absent outline and a zero-size
outline. Editor selections and SVG geometry are outside the payload.

Schema version 2 requires an exact registered template ID/version pair.
Currently the registry contains `classic-3` version 2. Older links that
predate kneepads restore that category as empty. Older links with armbands retain the rest of the look. Future geometry revisions
should keep published template versions available. An invalid, duplicate,
oversized, or unsupported look opens defaults with an explanation.

Sharing limits are 8,192 payload characters, 6,144 UTF-8 JSON bytes, and 64
swatches per attire category. Larger looks remain editable. These limits apply
only to serialization and sharing.

### Example

This example was copied from the studio and decoded back to JSON. Paste the
relative URL after the origin of a local root deployment, or append its query
to your deployment's base path.

```text
/?look=eyJzY2hlbWFWZXJzaW9uIjoyLCJ0ZW1wbGF0ZUlkIjoiY2xhc3NpYy0zIiwidGVtcGxhdGVWZXJzaW9uIjoyLCJwYWludCI6eyJvdXRlci1ib3JkZXIiOiIjMTIzNDU2IiwicGluay1tYWluIjoiI0UyNUE5QSIsInllbGxvdy1pbm5lciI6IiNGMkU2MDAiLCJibGFjay1jb3JlIjoiIzAwMDAwMCJ9LCJvdXRsaW5lIjp7ImNvbG9yIjoiI0FCQ0RFRiIsInNpemUiOjR9LCJhdHRpcmUiOnsidHJ1bmtzIjpbIiNGRjMxOUYiXSwid3Jpc3RiYW5kcyI6WyIjRkZFNTJCIl0sInRhc3NlbHMiOlsiIzI1RDZFNyIsIiNGRjMxOUYiLCIjMjVENkU3Il0sImtuZWVwYWRzIjpbIiMxNzE3MUIiLCIjM0JGRjlCIl19fQ
```

```json
{
	"schemaVersion": 2,
	"templateId": "classic-3",
	"templateVersion": 2,
	"paint": {
		"outer-border": "#123456",
		"pink-main": "#E25A9A",
		"yellow-inner": "#F2E600",
		"black-core": "#000000"
	},
	"outline": {
		"color": "#ABCDEF",
		"size": 4
	},
	"attire": {
		"trunks": ["#FF319F"],
		"wristbands": ["#FFE52B"],
		"tassels": ["#25D6E7", "#FF319F", "#25D6E7"],
		"kneepads": ["#17171B", "#3BFF9B"]
	}
}
```

## Architecture and artwork

- `src/lib/core/` holds the template and configuration contracts, palette,
  attire categories, defaults, validation, randomization, and the versioned
  JSON and URL codecs. These modules use plain TypeScript.
- `src/lib/templates/classic-3.ts` defines the approved M1 geometry and region metadata.
  Its `400 × 400` viewBox fixes the coordinate system. The ordered paint contours
  render back to front, and one optional compound clip cuts the eye openings
  through all layers. To refine the drawing, edit the path coordinates and check
  the openings and cheek contours at both large and small sizes.
- `src/lib/components/PaintMask.svelte` renders the template and color values
  using native SVG. Each path references a region ID, and multiple paths can
  share one color. The preview background is CSS on the page.
- `src/routes/+page.svelte` owns the configuration. `StudioColorControls.svelte`
  keeps tab and swatch selections in UI state and renders the shared editor.
  SvelteKit prerenders the root route with the static adapter and restores shared
  looks in the browser. The app uses local assets and needs no external
  services at runtime.

## Branding and deployment metadata

`static/favicon.svg` is a standalone copy of the approved `classic-3` version 2
paths and even-odd eye clip. Its square `16 12 368 368` viewBox centers the mask
with four source units of padding above and below; no paths are reshaped.
The exterior and eye openings stay transparent, and the favicon outline is disabled.
The studio mask separately defaults to a maximum-width outline in `#17171B`;
the favicon and header image stay unoutlined.
The favicon palette is outer border `#FF831D`, main `#FF319F`, inner
`#A4EF20`, and core `#17171B`. The studio uses the same palette on initial load and Reset All. Existing shared
looks keep their saved colors.

`static/favicon.ico` contains 16, 32, and 48 pixel versions rasterized from that
SVG, with 32-bit color, alpha, and legacy bitmap transparency masks. The root
layout references both files through SvelteKit's `asset()` helper so deployment
base paths work. Modern browsers can use the SVG; the ICO provides a fallback.
The studio header reuses the same SVG beside the WarriorMask wordmark.
`static/apple-touch-icon.png` (180×180) and `static/social-card.png` (1200×630)
are raster compositions of the approved artwork. All branding assets ship as
static files.

`src/lib/site.ts` defines the brand, intended production origin
[`https://warriormask.com`](https://warriormask.com), titles, descriptions and
social defaults. `SiteHead.svelte` renders the metadata into prerendered HTML.
Canonical URLs use the production origin and route path. Studio variations,
including `?look=…`, share the studio canonical. **Copy link** still uses the
origin and base path of the running app.

Public previews and local builds are served with `noindex` by default. To use
an absolute social image URL on a test deployment, set `VITE_DEPLOYMENT_ORIGIN`
to that deployment's HTTPS origin before building. For the public production
build only, set `VITE_DEPLOYMENT_ORIGIN=https://warriormask.com` and leave
`VITE_RESEARCH_MODE` unset or false. Research builds and the collection route
always carry `noindex`. Crawling is allowed so crawlers can read the directive.
The social card is shared by all looks.

Before public release, complete the rights review documented in the PRD and
verify the production domain, TLS, static routes, and social-card fetches on
the deployed site.

## Historical collection and research (M3.5 / M4a)

The local inventory in `data/archive/events/YYYY/` contains 25 events, 26
appearances, and 26 unresearched looks, initially without reconstructed
configurations. It distinguishes observations from full studio reconstructions
and event-history evidence from visual evidence. The opt-in M4a collection publishes a sanitized research snapshot; private notes
and local image references are excluded from static output.

Enable the research workspace locally with:

```sh
npm run research
```

This enables research mode and its loopback-only save service for that run.
To enable the same behavior with `npm run dev`, copy `.env.example` to
`.env.local`, set `VITE_RESEARCH_MODE` and `WARRIOR_LOCAL_RESEARCH` to `true`,
and restart Vite. `/collection` provides the inventory, progress and event
workspaces. Saved looks marked partial or verified appear as mask thumbnails
beside the event’s **Research →** link. `/gallery` displays saved reconstructions. Research-context links
open the existing studio with reference viewing, notes and explicit save/export
controls. Editing and in-app navigation pause during a local save or reload.
Returning to the standalone studio restores defaults or the look in its URL.
Ordinary studio links never overwrite collection records.

For a static test deployment, build with `VITE_RESEARCH_MODE=true npm run build`.
There are no production writes: export/copy validated event JSON and merge it
into the local file after review, preserving private metadata omitted from the
public snapshot. Edits made after the exported snapshot and unapplied reference
edits still trigger the unsaved-draft warning. Leave `VITE_RESEARCH_MODE` unset
or false for the public gallery. It shows saved
reconstructions when the appearance research and look verification are both
partial or verified. In either mode, select a card to view its read-only event
and appearance details. Research mode also offers a separate **Edit research
record** link. **Experiment with this look** opens the editable studio with the saved
paint, outline, and attire under a standalone `?look=…` link. The public build
includes only eligible looks and their display metadata. The standalone studio
loads that static gallery data only when opening a gallery detail link.
Hover over a gallery card or focus its link with the keyboard to enlarge the
mask from its center after the card animation. On wider screens the artwork
extends beyond the card. Reduced-motion mode keeps the card highlight.

The flag is not authentication. Direct saves and private image access require
both flags **and** the loopback development service; preview/build cannot enable
them. No browser local storage is used as the archive.
Local saves return the archive as read for that save, updated with the committed
event. Use **Reload current event data** to pick up unrelated file changes made
while a save was running.

Authorized PNG/JPEG/WebP reference files are placed manually under
`data/archive/private/` (10 MB maximum), then referenced in the metadata editor.
External images are links only; there are no uploads or automatic downloads.

See [the archive workflow](data/archive/README.md) for schemas, unknown versus
absent attire, references, private assets, and the research limitations.

```sh
npm run archive:validate
npm run archive:import -- --event 1990-04-01-wrestlemania-vi --appearance main-event --look ring-attire --url '<studio share URL>'
```

Imports reuse the existing `look` codec, require explicit `--overwrite` for an
existing reconstruction, and never mark a look historically verified. No new application dependencies are introduced. The CLI is offline; the browser
research workspace uses only the local same-origin research service when enabled. Keep authorized,
owner-provided private research files in Git-ignored `data/archive/private/`,
never `static/`.

## Checks

```sh
npm run archive:validate
npm test
npm run check
npm run lint
npm run build
```

`npm run build` writes the static site to `build/`. Use `npm run preview` to
inspect a production build locally. `npm run format` formats application files.

## M3a limitations

Classic Warrior is a vector redraw of the owner-provided reference, with the
central crest extended to a sharp point. Its shape and illustrative palette
carry no historical attribution. Attire is shown as color swatches. Edits live
in memory and reload restores the URL snapshot or the defaults. On a slow
connection, the static default preview may be briefly visible before the
client restores a shared look. Saved looks, export, and historical records
are outside M3a.
