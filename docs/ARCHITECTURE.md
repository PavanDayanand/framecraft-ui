# Architecture

Framecraft has three layers. The catalog website renders the design and configurator. Installable components own their interaction and styling. The registry generator packages their files for the shadcn CLI.

| Path | Responsibility |
| --- | --- |
| `src/main.jsx` | Landing page, routes, catalog filters, preview controls, and exports |
| `src/PixelScene.jsx` | Hero canvas, drawing loop, and animation lifecycle |
| `src/catalog.mjs` | Shared component names, categories, descriptions, and prop references |
| `src/previews.jsx` | Demo defaults, control definitions, and conversion to component props |
| `src/<slug>.tsx` | Installable component implementation |
| `src/<slug>.css` / `src/<slug>.tailwind.css` | Installable plain CSS and Tailwind v4 styles |
| `scripts/build-registry.mjs` | Generates the four variants per component under `public/r` |
| `vercel.json` | Vercel rewrites for browser routes |

## Add a component

1. Write the React component and plain CSS. Use native controls where their semantics fit the interaction.
2. Add its Tailwind stylesheet with the same public behavior. The Tailwind files use utilities for shared layout rules and keep CSS for component-specific rendering.
3. Register its slug, name, category, description, and public props in `catalog.mjs`. The slug matches the component and stylesheet filenames.
4. Register its defaults and controls in `previews.jsx`. Its props mapper serves both the live component and the export snippet.
5. Run the production build. Verify its catalog entry, props table, preview, and exported source. Install at least one variant into a separate React app before publishing.

## State and boundaries

A workbench owns its settings. Changing a dropdown selection updates that state, makes the preview reflect it, and exports it as the initial selection. The exported component accepts native select props for controlled use in another project. Catalog search, sorting, and filtering stay local to the catalog. Theme is shared by the site and stored in the browser.

The canvas draws behind the hero copy with a low-resolution pixel buffer. It targets 24 updates per second and stops scheduling frames when paused, offscreen, or in a hidden tab. The new 320 × 154 image draws about 2.6 times as many pixels as the previous 160 × 118 version. Profile at the same viewport before claiming a runtime improvement. The catalog-expansion build reported approximately 75 kB gzip JavaScript and 2.7 kB gzip CSS.

## Preview and motion

`PreviewStage.jsx` owns preview sizing, playback, the expanded dialog, and the offscreen preview. Desktop, tablet, and mobile are width caps inside the available space. The In context example reflows with a CSS container query. Those settings affect the demo only. They are kept separate from the props in the installable component.

The main preview uses an intersection observer. Editing while it is out of view reveals a compact duplicate driven by the same controls. The duplicate is inert so it does not add a second set of interactive controls to the keyboard order. Replay remounts the preview content to restart its entrance and initial animation. CSS transitions respond to changing props. The preview pauses continuous motion when hidden, and installed components honor reduced motion independently of the docs site.

`WorkbenchControls.jsx` renders presets and grouped controls from each preview definition. A slider updates immediately. An exact numeric entry commits on Enter or blur and clamps to the supported range. Configured props flow from the same state into usage and the AI prompt.

The refined hero renders against elapsed time on a 24 Hz drawing cadence. The canvas caches per-column geometry and still stops when paused, offscreen, or in a hidden tab. No profiling trace was captured for this revision.
