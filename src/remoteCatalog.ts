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
  },
  {
    id: 'innerscene-camp-85-folding-table',
    name: 'CAMP 85 折叠露营桌（便携设备）',
    description: '拉丝铝合金桌架与石墨色桌面，轻便折叠式露营桌。可用于房车驻车时的临时餐桌/户外桌面，不是车内固定安装家具。',
    category: 'table',
    downloadUrl: 'https://www.innerscene.com/api/library/camp-85-folding-camping-table-0769aa5a/download',
    sourceUrl: 'https://www.innerscene.com/tools/library/3d-parts/camp-85-folding-camping-table-0769aa5a',
    triangles: 14000,
    fileSize: '1.7 MB',
    realWidthMm: 860,
    realDepthMm: 560,
    realHeightMm: 710,
    suitability: 'portable-camping',
    mounting: 'portable',
    notes: 'CC0 公共领域许可，可使用、修改和再分发。来源页面标注实物比例尺寸 860×560×710 mm（宽×深×高），约14k三角面，铝合金/石墨色材质。它是便携露营桌，不作为固定式房车升降桌或车内家具的替代。'
  }
]
