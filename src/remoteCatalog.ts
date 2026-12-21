import type { AssetCategory } from './assetLibrary'

export type RemoteCatalogEntry = {
  id: string
  name: string
  description: string
  category: AssetCategory
  downloadUrl: string
  sourceUrl: string
  triangles?: number
  fileSize: string
  realWidthMm?: number
  realDepthMm?: number
  realHeightMm?: number
  suitability: 'rv-dedicated' | 'portable-camping' | 'general-reference'
  mounting: 'fixed-installation' | 'portable' | 'unknown'
  notes: string
}

/** Free downloadable GLB assets with a source page explicitly declaring CC0.
 * General furniture is marked as reference, never as RV-specific equipment.
 */
export const remoteCatalog: readonly RemoteCatalogEntry[] = [
  {
    id: 'innerscene-sofa-bed-closed',
    name: '双人沙发床（通用参考）',
    description: '带材质的原创建模沙发床，闭合状态；可作为房车卡座/沙发尺寸布局参考，需按实际车内尺寸调整。',
    category: 'sofa',
    downloadUrl: 'https://www.innerscene.com/api/library/sofa-bed-closed-original-interior-furnishing-705f5277/download',
    sourceUrl: 'https://www.innerscene.com/tools/library/3d-parts/sofa-bed-closed-original-interior-furnishing-705f5277',
    fileSize: '378 KB',
    realWidthMm: 2180, realDepthMm: 954, realHeightMm: 900,
    suitability: 'general-reference', mounting: 'unknown',
    notes: 'Innerscene页面明确标注CC0，可免费使用、修改和再分发。原创建模，尺寸约2180×954×900mm；不是房车专用商品，需自行核对安装空间。'
  },
  {
    id: 'innerscene-kitchen-cabinet',
    name: '厨房地柜（通用参考）',
    description: 'Kenney Furniture Kit低多边形厨房地柜GLB；适合快速布局占位和尺寸调整，不是房车专用产品。',
    category: 'kitchen',
    downloadUrl: 'https://www.innerscene.com/api/library/kitchen-cabinet-ff622f5c/download',
    sourceUrl: 'https://www.innerscene.com/tools/library/3d-parts/kitchen-cabinet-ff622f5c',
    fileSize: '10 KB',
    suitability: 'general-reference', mounting: 'unknown',
    notes: 'Innerscene页面明确标注CC0，来源为Kenney Furniture Kit。低多边形、纯色模型，页面未提供可靠实物尺寸。'
  },
  {
    id: 'innerscene-bed-single',
    name: '单人床（通用参考）',
    description: 'Kenney Furniture Kit单人床GLB；用于睡铺布局参考，模型风格简化，需按房车床垫规格调整。',
    category: 'bed',
    downloadUrl: 'https://www.innerscene.com/api/library/bed-single-7169beb8/download',
    sourceUrl: 'https://www.innerscene.com/tools/library/3d-parts/bed-single-7169beb8',
    fileSize: '18 KB',
    suitability: 'general-reference', mounting: 'unknown',
    notes: 'Innerscene页面明确标注CC0，来源为Kenney Furniture Kit。低多边形模型，页面未提供可靠实物尺寸。'
  },
  {
    id: 'innerscene-slim-bedside-cabinet',
    name: '窄体床边储物柜（通用参考）',
    description: '橡木色、陶土色与石墨色饰面的原创建模窄体柜，带PBR材质；可作房车储物柜布局参考。',
    category: 'cabinet',
    downloadUrl: 'https://www.innerscene.com/api/library/slit-30-slim-bedside-cabinet-9b3c21aa/download',
    sourceUrl: 'https://www.innerscene.com/tools/library/3d-parts/slit-30-slim-bedside-cabinet-9b3c21aa',
    fileSize: '2.2 MB',
    realWidthMm: 310, realDepthMm: 430, realHeightMm: 620,
    suitability: 'general-reference', mounting: 'unknown',
    notes: 'Innerscene页面明确标注CC0。来源页面尺寸310×430×620mm（宽×深×高），约5k三角面；家用参考柜，非房车专用。'
  },
  {
    id: 'innerscene-camp-table',
    name: '折叠露营桌（便携设备）',
    description: '铝合金折叠X形桌架与卷帘式桌面；适合驻车露营场景，不是固定式车内升降桌。',
    category: 'table',
    downloadUrl: 'https://www.innerscene.com/api/library/camp-table-9a758500/download',
    sourceUrl: 'https://www.innerscene.com/tools/library/3d-parts/camp-table-9a758500',
    fileSize: '7.3 MB',
    realWidthMm: 698, realDepthMm: 700, realHeightMm: 700,
    suitability: 'portable-camping', mounting: 'portable',
    notes: 'Innerscene原创建模，页面明确标注CC0。尺寸698×700×700mm；便携露营桌，不可冒充固定家具。'
  },
  {
    id: 'innerscene-folding-camping-kitchen',
    name: '折叠式露营厨房台（便携设备）',
    description: '铝合金/织物/层压板结构；折叠工作台、侧置炉具架、可拆挡风板与储物箱。不是固定式车内橱柜。',
    category: 'kitchen',
    downloadUrl: 'https://www.innerscene.com/api/library/camp-kitchen-station-camping-work-station-4dd50007/download',
    sourceUrl: 'https://www.innerscene.com/tools/library/3d-parts/camp-kitchen-station-camping-work-station-4dd50007',
    fileSize: '1.2 MB',
    realWidthMm: 1530, realDepthMm: 573, realHeightMm: 977,
    suitability: 'portable-camping', mounting: 'portable',
    notes: 'CC0公共领域许可。来源页面标注尺寸1530×573×977mm（宽×深×高），约15k三角面。便携设备，不作为固定式房车厨房柜。'
  },
  {
    id: 'innerscene-camp-85-folding-table',
    name: 'CAMP 85 折叠露营桌（便携设备）',
    description: '铝合金桌架与石墨色桌面；可用于驻车临时餐桌/户外桌面，不是车内固定安装家具。',
    category: 'table',
    downloadUrl: 'https://www.innerscene.com/api/library/camp-85-folding-camping-table-0769aa5a/download',
    sourceUrl: 'https://www.innerscene.com/tools/library/3d-parts/camp-85-folding-camping-table-0769aa5a',
    fileSize: '1.7 MB',
    realWidthMm: 860, realDepthMm: 560, realHeightMm: 710,
    suitability: 'portable-camping', mounting: 'portable',
    notes: 'CC0公共领域许可。来源页面标注尺寸860×560×710mm（宽×深×高），约14k三角面。便携设备，不作为固定式房车升降桌。'
  },
  {
    id: 'codelove-bed-bunk',
    name: '双层床架（通用参考）',
    description: '可用于上下铺初步布局；尺寸需按实际床垫、护栏和固定结构核对。',
    category: 'bed',
    downloadUrl: 'https://models.codelove.in/library/furniture-kit/bed-bunk.glb',
    sourceUrl: 'https://models.codelove.in/models/furniture-kit-bed-bunk/',
    triangles: 466, fileSize: '12 KB',
    realWidthMm: 570, realDepthMm: 1090, realHeightMm: 850,
    suitability: 'general-reference', mounting: 'unknown',
    notes: '来源页明确标注CC0 1.0。尺寸为模型包围盒（宽×深×高），不是房车专用商品规格。模型为低多边形简化参考，不可用于结构、安全、燃气、电气或施工尺寸判断。'
  },
  {
    id: 'codelove-bed-double',
    name: '双人床（通用参考）',
    description: '用于床位布局占位；不是房车床垫或床架的真实商品尺寸。',
    category: 'bed',
    downloadUrl: 'https://models.codelove.in/library/furniture-kit/bed-double.glb',
    sourceUrl: 'https://models.codelove.in/models/furniture-kit-bed-double/',
    triangles: 214, fileSize: '11 KB',
    realWidthMm: 960, realDepthMm: 1130, realHeightMm: 380,
    suitability: 'general-reference', mounting: 'unknown',
    notes: '来源页明确标注CC0 1.0。尺寸为模型包围盒（宽×深×高），不是房车专用商品规格。模型为低多边形简化参考，不可用于结构、安全、燃气、电气或施工尺寸判断。'
  },
  {
    id: 'codelove-bed-single',
    name: '单人床（通用参考）',
    description: '用于单人睡铺空间布局参考；不是标准床垫规格。',
    category: 'bed',
    downloadUrl: 'https://models.codelove.in/library/furniture-kit/bed-single.glb',
    sourceUrl: 'https://models.codelove.in/models/furniture-kit-bed-single/',
    triangles: 214, fileSize: '10 KB',
    realWidthMm: 570, realDepthMm: 1130, realHeightMm: 380,
    suitability: 'general-reference', mounting: 'unknown',
    notes: '来源页明确标注CC0 1.0。尺寸为模型包围盒（宽×深×高），不是房车专用商品规格。模型为低多边形简化参考，不可用于结构、安全、燃气、电气或施工尺寸判断。'
  },
  {
    id: 'codelove-kitchen-cabinet',
    name: '厨房地柜模块（通用参考）',
    description: '作为橱柜组合基础模块；未包含房车专用锁扣或抗震固定件。',
    category: 'kitchen',
    downloadUrl: 'https://models.codelove.in/library/furniture-kit/kitchen-cabinet.glb',
    sourceUrl: 'https://models.codelove.in/models/furniture-kit-kitchen-cabinet/',
    triangles: 114, fileSize: '8 KB',
    realWidthMm: 430, realDepthMm: 450, realHeightMm: 450,
    suitability: 'general-reference', mounting: 'unknown',
    notes: '来源页明确标注CC0 1.0。尺寸为模型包围盒（宽×深×高），不是房车专用商品规格。模型为低多边形简化参考，不可用于结构、安全、燃气、电气或施工尺寸判断。'
  },
  {
    id: 'codelove-kitchen-cabinet-upper',
    name: '厨房吊柜模块（通用参考）',
    description: '吊柜排布参考；实际安装需补充房车专用锁扣和防脱固定设计。',
    category: 'cabinet',
    downloadUrl: 'https://models.codelove.in/library/furniture-kit/kitchen-cabinet-upper.glb',
    sourceUrl: 'https://models.codelove.in/models/furniture-kit-kitchen-cabinet-upper/',
    triangles: 80, fileSize: '7 KB',
    realWidthMm: 430, realDepthMm: 220, realHeightMm: 390,
    suitability: 'general-reference', mounting: 'unknown',
    notes: '来源页明确标注CC0 1.0。尺寸为模型包围盒（宽×深×高），不是房车专用商品规格。模型为低多边形简化参考，不可用于结构、安全、燃气、电气或施工尺寸判断。'
  },
  {
    id: 'codelove-kitchen-fridge',
    name: '冰箱外形参考（通用）',
    description: '厨房设备空间占位；不是Dometic等品牌真实产品模型。',
    category: 'fridge',
    downloadUrl: 'https://models.codelove.in/library/furniture-kit/kitchen-fridge.glb',
    sourceUrl: 'https://models.codelove.in/models/furniture-kit-kitchen-fridge/',
    triangles: 250, fileSize: '11 KB',
    realWidthMm: 430, realDepthMm: 290, realHeightMm: 920,
    suitability: 'general-reference', mounting: 'unknown',
    notes: '来源页明确标注CC0 1.0。尺寸为模型包围盒（宽×深×高），不是房车专用商品规格。模型为低多边形简化参考，不可用于结构、安全、燃气、电气或施工尺寸判断。'
  },
  {
    id: 'codelove-kitchen-sink',
    name: '厨房水槽模块（通用参考）',
    description: '用于单槽水槽和台面开孔初步布局；非真实商品。',
    category: 'sink',
    downloadUrl: 'https://models.codelove.in/library/furniture-kit/kitchen-sink.glb',
    sourceUrl: 'https://models.codelove.in/models/furniture-kit-kitchen-sink/',
    triangles: 318, fileSize: '13 KB',
    realWidthMm: 430, realDepthMm: 450, realHeightMm: 490,
    suitability: 'general-reference', mounting: 'unknown',
    notes: '来源页明确标注CC0 1.0。尺寸为模型包围盒（宽×深×高），不是房车专用商品规格。模型为低多边形简化参考，不可用于结构、安全、燃气、电气或施工尺寸判断。'
  },
  {
    id: 'codelove-kitchen-stove',
    name: '炉灶模块（通用参考）',
    description: '用于灶具位置占位；不能作为燃气、电气或散热安装尺寸依据。',
    category: 'cooktop',
    downloadUrl: 'https://models.codelove.in/library/furniture-kit/kitchen-stove.glb',
    sourceUrl: 'https://models.codelove.in/models/furniture-kit-kitchen-stove/',
    triangles: 830, fileSize: '17 KB',
    realWidthMm: 430, realDepthMm: 450, realHeightMm: 450,
    suitability: 'general-reference', mounting: 'unknown',
    notes: '来源页明确标注CC0 1.0。尺寸为模型包围盒（宽×深×高），不是房车专用商品规格。模型为低多边形简化参考，不可用于结构、安全、燃气、电气或施工尺寸判断。'
  },
  {
    id: 'codelove-lounge-design-sofa',
    name: '双人休闲沙发（通用参考）',
    description: '房车卡座/沙发区域形态占位；需按车内空间调整。',
    category: 'sofa',
    downloadUrl: 'https://models.codelove.in/library/furniture-kit/lounge-design-sofa.glb',
    sourceUrl: 'https://models.codelove.in/models/furniture-kit-lounge-design-sofa/',
    triangles: 116, fileSize: '5 KB',
    realWidthMm: 1120, realDepthMm: 410, realHeightMm: 400,
    suitability: 'general-reference', mounting: 'unknown',
    notes: '来源页明确标注CC0 1.0。尺寸为模型包围盒（宽×深×高），不是房车专用商品规格。模型为低多边形简化参考，不可用于结构、安全、燃气、电气或施工尺寸判断。'
  },
  {
    id: 'codelove-shower',
    name: '淋浴间组件（通用参考）',
    description: '卫浴空间初步占位；不替代防水底盘、门体和排水结构设计。',
    category: 'bath',
    downloadUrl: 'https://models.codelove.in/library/furniture-kit/shower.glb',
    sourceUrl: 'https://models.codelove.in/models/furniture-kit-shower/',
    triangles: 810, fileSize: '16 KB',
    realWidthMm: 560, realDepthMm: 580, realHeightMm: 1090,
    suitability: 'general-reference', mounting: 'unknown',
    notes: '来源页明确标注CC0 1.0。尺寸为模型包围盒（宽×深×高），不是房车专用商品规格。模型为低多边形简化参考，不可用于结构、安全、燃气、电气或施工尺寸判断。'
  },
  {
    id: 'codelove-toilet',
    name: '马桶组件（通用参考）',
    description: '卫生间布局占位；非房车专用旋转马桶或便携式马桶商品。',
    category: 'bath',
    downloadUrl: 'https://models.codelove.in/library/furniture-kit/toilet.glb',
    sourceUrl: 'https://models.codelove.in/models/furniture-kit-toilet/',
    triangles: 230, fileSize: '9 KB',
    realWidthMm: 310, realDepthMm: 480, realHeightMm: 450,
    suitability: 'general-reference', mounting: 'unknown',
    notes: '来源页明确标注CC0 1.0。尺寸为模型包围盒（宽×深×高），不是房车专用商品规格。模型为低多边形简化参考，不可用于结构、安全、燃气、电气或施工尺寸判断。'
  }
]
