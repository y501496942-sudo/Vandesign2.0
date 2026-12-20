# VanDesign 2.0

A clean-room rebuild of a camper-van spatial design studio.

## Product principles
- Vehicle geometry, catalog assets, layout data, and rendering are separate concerns.
- Dimensions are metric and stored in meters internally; the UI displays millimeters.
- The first milestone is a responsive parametric workspace, not a claim of OEM-accurate vehicle data.
- Local project persistence; JSON import/export for portable backups.
- AI-assisted workflows will be layered on later without requiring a paid API for core editing.

## Stack
React, TypeScript, Vite, Three.js via React Three Fiber, Drei.

## Development
```sh
npm install
npm run dev
npm run build
```

GitHub Pages is deployed from the `dist` directory by the workflow in `.github/workflows/deploy.yml`.
