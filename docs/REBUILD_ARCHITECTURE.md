# VanDesign 2.0 — Rebuild Architecture and Delivery Plan

## Product definition

VanDesign is a browser-based, mobile-accessible 3D interior design studio dedicated to recreational vehicles. The intended experience is comparable in workflow ambition to consumer interior-design planners: select or define a real vehicle shell, furnish it with realistic objects, edit in 2D and 3D, and produce useful design outputs.

The product is not a static model gallery, a generic room planner, or a page containing a collection of download links.

## Product pillars

1. Vehicle library: real vehicle identities and traceable geometry/data.
2. RV asset library: real RV furniture, appliances, fixtures and installation hardware, with separate portable and generic-reference categories.
3. Parametric vehicle editor: vehicle shell dimensions, body shape, openings and interior structure.
4. 3D design engine: selection, placement, transforms, snapping, collision, hierarchy and undo/redo.
5. Synchronized 2D/3D workflows.
6. Presentation and output: materials, lighting, views, drawings, schedules and project portability.

## Proposed technical boundaries

### Application shell
React + TypeScript remains a viable browser UI layer. The interface should be responsive, but complex editing must be designed around the 3D workspace rather than a conventional form-heavy page.

### Scene and geometry core
Three.js / React Three Fiber can remain the rendering foundation, subject to a focused technical spike. Geometry, transforms, picking, drag controls, snapping, bounds and collision calculations should live in dedicated engine modules rather than a monolithic React component.

### Domain model
Define versioned, typed records for:
- Vehicle model and variant
- Vehicle geometry and openings
- Asset/product identity
- Asset file and license/provenance
- Scene object instance and transform
- Project and revision

Keep canonical dimensions in meters internally and expose millimeters in the UI. Store coordinate-system and axis conventions explicitly for every imported asset.

### Asset pipeline
Separate catalog metadata from binary files. Each asset follows explicit states:
`discovered → source-reviewed → license-reviewed → downloaded → file-validated → parsed → rendered → dimension-calibrated → accepted`.

An asset must not appear as “ready to use” before it reaches the required state. Record the source URL, creator/manufacturer, license evidence, file hash, file format, file size, model bounds, units, axis orientation and validation result.

Do not rely on third-party download URLs being CORS-accessible. Prefer permitted, stable, versioned asset hosting or user-provided imports. Do not mirror or redistribute files without permission.

### Vehicle data pipeline
Keep OEM-specific vehicle variants separate from generic templates. Each OEM record needs make, model, model year, wheelbase, body length/roof variant, source document, dimensional confidence and geometry status. Do not generate an “OEM-accurate” body from generic width/height parameters.

### Project persistence
Use a versioned project schema and explicit migration strategy. Local persistence may support the first browser release, but project export/import must be tested with real binary assets and across browser sessions. Avoid silent data loss when an asset is missing.

## Delivery phases and acceptance gates

### Phase 0 — Baseline and architecture
- Audit existing code and deployment.
- Agree on coordinate conventions, domain entities and module boundaries.
- Define a repeatable model-load test.
- Decide which existing modules are safe to reuse after review.

Gate: architecture and test plan are documented; no unsupported claims about existing functionality.

### Phase 1 — Reliable 3D workspace foundation
- Create a clean scene-engine boundary.
- Implement a test vehicle shell and camera/navigation.
- Implement object selection, transform controls, snapping and scene hierarchy.
- Add undo/redo and deterministic save/load for a small test scene.

Gate: a test scene can be edited, saved, refreshed, restored and inspected without losing object transforms.

### Phase 2 — Asset ingestion and furniture library
- Build catalog schema, source/license review workflow and asset status UI.
- Implement upload/download validation, parsing, preview, orientation calibration and true-dimension calibration.
- Build RV-first categories and filters.
- Populate only assets whose sources and permissions are verified.

Gate: at least one complete, traceable, licensed model per initial asset category passes download/import/refresh/reload/render/place/edit tests. Catalog counts are derived from actual accepted records.

### Phase 3 — Vehicle library and parametric body
- Implement vehicle make/model/year/variant records.
- Add source-backed dimensional data and confidence labels.
- Build body geometry with wheel arches, doors, windows, cab transition and roof/body variants.
- Keep generic templates explicitly separate.

Gate: selected vehicle variant has traceable source data and geometry that can be dimensionally compared with the source drawing.

### Phase 4 — Full interior design workflow
- Improve object transforms and snapping.
- Add robust collision and clearance checks.
- Add object grouping, duplication, alignment, layers and editable properties.
- Support furniture installation height and wall/ceiling mounted objects.

Gate: users can create a representative complete interior layout using accepted library assets.

### Phase 5 — 2D/3D synchronization
- Provide plan and elevation views derived from the same scene model.
- Synchronize object transforms and dimensions in all views.
- Add dimension annotations and opening/clearance overlays.

Gate: edits in each view update the same scene state and survive save/reload.

### Phase 6 — Materials, lighting and outputs
- Add material assignment, lighting presets and presentation camera controls.
- Export images, plans, elevations and asset schedules.
- Validate project portability and backups.

Gate: a saved design can be reopened and exported with consistent geometry and asset references.

### Phase 7 — Quality and release
- Test desktop and mobile browser behavior.
- Test large scenes, large GLBs, memory use and recovery from invalid assets.
- Verify deployed production build and provide a known-limitations list.

Gate: release checklist passes; remaining limitations are explicit.

## Quality rules

- A successful build proves compilation only.
- A successful download proves transport only.
- A valid GLB container proves file structure only.
- A successful parse proves parsing only.
- A visible model proves rendering only.
- Correct scale/orientation requires calibration against known dimensions.
- A vehicle model requires comparison against a source drawing or measured reference.
- A product is “RV-dedicated” only when the source supports that claim.
- “Free” and “CC0” require evidence from the actual source/license, not an inferred URL or catalog label.

## Immediate next engineering task

Complete the Phase 0 review of the existing scene and asset pipeline, then run a reproducible end-to-end GLB test in a browser. Use the result to decide whether the current import subsystem is salvageable or should be replaced before building the larger library.
