# warrior

A local-first face paint studio inspired by Ultimate Warrior. The M1 proof of concept
renders one standalone SVG mask with four independently editable colors.

## Run locally

Tested with Node.js 22.23.2 and npm 10.9.8. From the repository root:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173/`. Choose a
palette color or use the native color picker for any of the four layers. Reset
restores peach, pink, yellow, and black.

## Architecture and artwork

- `src/lib/core/` holds the template and configuration contracts, palette,
  deterministic defaults, and configuration validation. These modules use plain
  TypeScript.
- `src/lib/templates/classic-3.ts` defines the draft geometry and region metadata.
  Its `400 × 400` viewBox fixes the coordinate system. The ordered paint contours
  render back to front, and one optional compound clip cuts the eye openings
  through all layers. To refine the drawing, edit the path coordinates and check
  the openings and cheek contours at both large and small sizes.
- `src/lib/components/PaintMask.svelte` renders the template and color values
  using native SVG. Each path references a region ID, and multiple paths can
  share one color. The preview background is CSS on the page.
- `src/routes/+page.svelte` owns the editor state. SvelteKit prerenders the root
  route with the static adapter. The app uses local assets and needs no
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

## M1 limitations

Classic Warrior is a vector redraw of the owner-provided reference, with the
central crest extended to a sharp point. The draft is pending visual review.
Its shape and illustrative palette carry no historical attribution. Changes
live in memory and reset on reload. Attire editing, randomization, persistence,
sharing, export, and the historical archive are outside M1.
