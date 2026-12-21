# VanDesign 2.0 — Phase 0 Product Baseline Audit

Audit date: 2026-12-22
Audited ref: `main` at `013f0f8c23948a443b07ec4bfdff4839415f001f`

## Purpose

This document records the verified starting point for the rebuild. It is not a statement that the product is complete. The previous implementation is treated as an audit subject, not as a product design to preserve.

## Verified repository facts

- Frontend: React 18, TypeScript, Vite.
- 3D stack: Three.js 0.170, React Three Fiber 8, Drei 9.
- Deployment: GitHub Pages through `.github/workflows/deploy.yml`.
- The latest recorded workflow for the audited commit completed both build and Pages deployment successfully. This verifies compilation/deployment only, not the quality or correctness of the interactive product.
- The application currently stores project state in browser localStorage and imported assets in IndexedDB.
- The project JSON export embeds locally stored assets as base64.

## Current product gaps confirmed in source

### 1. Vehicle representation

The current `Vehicle` scene is a parametric rectangular interior shell made from box geometries. Side doors, windows, wheels and wheel arches are illustrative primitives. The source itself labels these details as generic and not OEM geometry.

The vehicle selector currently contains four generic templates: van, box truck, bus and trailer. These are not a make/model/year database and do not establish OEM-accurate body geometry.

### 2. Furniture representation and catalog

The built-in furniture pieces are primitive box-based placeholders. They are not realistic retail or RV furniture models.

The current remote catalog source contains 18 entries:
- 1 marked `rv-dedicated`
- 3 marked `portable-camping`
- 15 marked `general-reference`

The count is a source-code inventory, not a count of models successfully downloaded, parsed, rendered or validated in the browser. No item may be represented as a verified working model until those steps are tested.

The product reference list contains product/CAD source references and product dimensions, but does not include licensed, ready-to-use 3D product models for every listed item. Manufacturer product data must not be presented as a downloadable 3D asset.

### 3. GLB import pipeline

The code includes GLB v2 header/chunk validation, IndexedDB persistence and a Three.js GLTFLoader parse path. The remote download path uses browser `fetch`, which may be affected by the source host's CORS policy.

These code paths have not yet been demonstrated by an end-to-end test proving that a representative model downloads, persists, reloads after refresh, renders with correct orientation and scale, and can be placed and edited. A successful TypeScript/Vite build is not evidence of that behavior.

### 4. Design-engine limitations

The current application has a useful starting point for basic placement, dimensions, a 2D plan, and simple layout checks. However, it is not yet a full interior-design engine. The current furniture meshes are not realistic product assets, the vehicle geometry is not OEM-specific, and the layout checks are approximate.

## Rebuild rules

1. Do not copy the old VanDesign prototype's code, UI, layout or implementation. The old repository is reference-only.
2. Treat the current VanDesign 2.0 code as an audit subject. Reuse a module only after review and a documented decision; do not preserve it merely because it exists.
3. No fabricated model counts, model availability, dimensions, licenses or OEM claims.
4. Distinguish source product data, downloadable source files, imported files, successfully parsed files, rendered models and validated real-world dimensions.
5. Every model record must carry provenance, license status, suitability, mounting type, dimensions and confidence.
6. RV-specific, portable camping and generic reference assets must remain visibly separate.
7. No phase is complete based only on commits or successful builds. It needs a reproducible acceptance test.
8. Do not claim a deployed feature is verified until it has been tested in the deployed site.

## Phase 0 exit criteria

- Product requirements and acceptance tests are written down.
- Current architecture and technical risks are documented.
- The first end-to-end 3D asset test is defined and can be run reproducibly.
- A reviewed rebuild architecture is agreed before large-scale feature implementation.
