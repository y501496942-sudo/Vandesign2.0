# Original procedural RV furniture models

The first in-house model set is generated directly from parametric Three.js geometry in `src/models/RVAssetModel.tsx`. It is not a set of external downloads and does not claim to reproduce any named manufacturer's product.

## Current procedural model families

- Bed: platform/base, mattress, paired pillows and trim.
- Sofa: base, seat cushions, backrest, arms and loose cushions.
- Kitchen module: cabinet carcass, paired doors, worktop, inset sink, faucet and cooktop ring.
- Overhead/storage cabinet: rounded carcass, paired front panels, metal pulls and lower trim.
- Table: rounded top, pedestal and floor plate.
- Refrigerator: main enclosure, split front doors and pulls.
- Bathroom module: shower tray, translucent-look enclosure panels and toilet assembly.

## Parametric contract

The workspace passes width, depth and height in meters. Each model is built around a local origin at the center of its footprint, with the base at Y=0. The existing project inspector continues to control the outer dimensions and placement.

These are original design-stage geometry assets. They are not manufacturer CAD, certified installation drawings, or claims of exact product construction. RV-specific engineering details such as mounting brackets, travel latches, vibration isolation, ventilation clearances, service access and weight must be added and reviewed before any model is considered production-ready.

## Validation status

Source implementation is committed on the `feature/procedural-rv-models` branch. A GitHub Actions build check is configured for the branch and its pull request. A successful build validates compilation only; the 3D scene still requires deployed browser verification for shape, selection, transforms, scaling and mobile performance.
