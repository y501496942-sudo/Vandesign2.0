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

## Real model library (first import milestone)
- Import single-file binary glTF (`.glb`) models from product/model sources you are authorized to use.
- Imported model files are stored in this browser's IndexedDB and can be placed into the 3D layout.
- The project JSON export embeds imported GLB files so a backup can restore both the layout and its imported models.
- The built-in primitive components are dimension placeholders, not real retail product models.
- Imported assets are user-supplied; verify the source's license/permission before using or sharing a model.
- Initial imported model placement uses editable starter dimensions (1,000 × 550 × 800 mm); adjust them in the properties panel to match the manufacturer's published dimensions.
