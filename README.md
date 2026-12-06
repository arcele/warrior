# warrior

A local-first face paint studio inspired by Ultimate Warrior. Customize a standalone SVG mask with four paint colors and choose independent
colors for trunks, armbands, wristbands, and tassels.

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
and a six-digit hex input. Use the arrow keys, Home, or End to switch tabs
when a tab has focus. Current attire swatches appear beneath the mask at
every screen size. The preview sits beside the editor on desktop and stacks
above it on tablets and phones. Select an attire swatch and use
**Edit color** to jump to the editor on a stacked layout.

**+ Add color** copies the selected swatch in that category, or uses its first
swatch when the selection is elsewhere. Empty categories use their default
color. **Remove** deletes the selected swatch. Each category shows its colors
in order.

**Randomize** draws a palette color independently for each paint region and
existing attire swatch while keeping each category's swatch count. It also
recolors an enabled outline and keeps its thickness.
**Reset All** restores the default paint colors (peach, pink, yellow, and black)
and one swatch per attire category (pink trunks, lime armbands, yellow
wristbands, and cyan tassels). Reset All turns the outline off.

## Architecture and artwork

- `src/lib/core/` holds the template and configuration contracts, palette,
  attire categories, configuration defaults and validation, and randomization. These modules use plain
  TypeScript.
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
  SvelteKit prerenders the root route with the static adapter. The app uses local assets and needs no
  external services at runtime.

## Checks

```sh
npm test
npm run check
npm run lint
npm run build
```

`npm run build` writes the static site to `build/`. Use `npm run preview` to
inspect a production build locally. `npm run format` formats application files.

## M2 limitations

Classic Warrior is a vector redraw of the owner-provided reference, with the
central crest extended to a sharp point. Its shape and illustrative palette
carry no historical attribution. Attire is shown as color swatches. Edits live
in memory and reset on reload. Persistence, sharing, export, and the historical
archive are outside M2.
