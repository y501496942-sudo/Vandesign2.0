import type { AssetCategory } from './assetLibrary'

export type RemoteCatalogEntry = {
  id: string
  name: string
  description: string
  category: AssetCategory
  downloadUrl: string
  sourceUrl: string
  triangles: number
  fileSize: string
  realWidthMm?: number
  realDepthMm?: number
  realHeightMm?: number
  suitability: 'rv-dedicated' | 'portable-camping' | 'general-reference'
  mounting: 'fixed-installation' | 'portable' | 'unknown'
  notes: string
}

/**
 * Curated RV / camping equipment catalog.
 * Entries are individually labeled: portable camping gear is not presented
 * as built-in RV cabinetry. Only assets with verified public redistribution
 * permission and a direct source download are listed.
 */
export const remoteCatalog: readonly RemoteCatalogEntry[] = [
  {
    id: 'innerscene-folding-camping-kitchen',
    name: '折叠式露营厨房台（便携设备）',
    description: '铝合金/织物/层压板结构；折叠工作台、侧置炉具架、可拆挡风板与拉链储物箱。适合露营及房车外部/临时烹饪场景，不是固定式车内橱柜。',
    category: 'kitchen',
    downloadUrl: 'https://www.innerscene.com/api/library/camp-kitchen-station-camping-work-station-4dd50007/download',
    sourceUrl: 'https://www.innerscene.com/tools/library/3d-parts/camp-kitchen-station-camping-work-station-4dd50007',
    triangles: 15000,
    fileSize: '1.2 MB',
    realWidthMm: 1530,
    realDepthMm: 573,
    realHeightMm: 977,
    suitability: 'portable-camping',
    mounting: 'portable',
    notes: 'CC0 公共领域许可，可使用、修改和再分发。来源页面标注实物比例尺寸 1530×573×977 mm（宽×深×高），约15k三角面，PBR材质嵌入GLB。尺寸来自模型页面，不代表某品牌商品规格。下载接口及跨域访问仍需在软件中实测。'
  }
]
