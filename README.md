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


## 车辆结构模板与尺寸参数

设计属性中的车辆基础尺寸现在提供四种通用起步模板：厢式货车、箱式货车、巴士/客车、拖挂式房车。选择模板会载入一组可编辑的参考车厢尺寸、轴距和前后悬参数；轴距会同步影响 3D 预览中的车轮位置。所有模板均为通用布局参考，不对应任何具体品牌或原厂车型，不能用于道路合规或施工放样。请优先用实际车辆测量值或经核验的厂家资料覆盖模板数据，并在“尺寸数据依据”中标明来源类型。
