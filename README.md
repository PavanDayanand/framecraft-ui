# Framecraft UI

A public React component workbench with a pixel-motion homepage, Violet and Black & white themes, and source exports.

## Run locally

Requires Node 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

The homepage introduces the library. Browse Keycap Button, Switchboard Select, Signal Badge, and Step Meter at `/components`. The workbench updates the live preview, usage example, and AI prompt from the same settings.

```sh
npm run build
npm run preview
```

The build generates four registry variants per component in `public/r` and copies them into `dist/r`. Select a variant in the workbench to see the matching command. Use the production preview to verify generated output. Rebuild the registry after changing an installable source file.

The Tailwind variants require Tailwind CSS v4 configured in the destination project. The CSS variants have no styling dependency. Run the CLI in a React project already configured for shadcn, and check the actual import location if your aliases differ.

## Deploy to Vercel

Import the GitHub repository after pushing the desired branch. The repository includes a Vite preset and rewrites for catalog, component, and docs routes. Verify a direct link to a component and a JSON URL under `/r` after deployment.

## Learn the codebase

Start with [the learning path](LEARNING.md) and [the architecture map](docs/ARCHITECTURE.md). It includes practical debugging, architecture, and performance exercises.
