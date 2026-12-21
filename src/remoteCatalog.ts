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
  }
]
