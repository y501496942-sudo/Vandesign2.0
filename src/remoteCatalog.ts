import type { AssetCategory } from './assetLibrary'

export const remoteCatalog = [
  {
    id: 'mint-fabric-loveseat',
    name: '双人布艺沙发（Fabric Loveseat）',
    description: '浅蓝布艺双人沙发 · 通用模型',
    category: 'sofa',
    downloadUrl: 'https://cdn.mint.gg/owned-artifacts/54115d1f25f327bc9f0126f63f276fb4ee0366fe15de1f2743c9be99a9db768a',
    sourceUrl: 'https://mint.gg/free-3d-models/fabric-loveseat',
    triangles: 19322,
    fileSize: '1.3 MB',
    notes: 'CC0 通用模型；发布文件包围盒约 1900×1140×1150 mm，不代表实物商品尺寸。软件初始摆放尺寸为房车布局参考值，请按实际需求调整。'
  },
  {
    id: 'mint-double-bed',
    name: '双人床（Double Bed With Headboard）',
    description: '木质床架、软包床头与床品 · 通用模型',
    category: 'bed',
    downloadUrl: 'https://cdn.mint.gg/owned-artifacts/730c40081716b12f9a7766a5b7a90cb800f14b50db41fa583c8942bf9f780e98',
    sourceUrl: 'https://mint.gg/free-3d-models/double-bed-with-headboard',
    triangles: 19904,
    fileSize: '1.8 MB',
    notes: 'CC0 通用模型；发布文件包围盒约 1560×919×1890 mm，不代表实物商品尺寸。软件初始摆放尺寸为房车布局参考值，请按实际需求调整。'
  },
  {
    id: 'mint-kitchen-cabinet',
    name: '厨房地柜（Kitchen Cabinet）',
    description: '白色双门抽屉地柜、台面与金属拉手 · 通用模型',
    category: 'kitchen',
    downloadUrl: 'https://cdn.mint.gg/owned-artifacts/4fee1d8ad316fe68c8e2884a360590f4884278db11189fd7e29e669b66a50543',
    sourceUrl: 'https://mint.gg/free-3d-models/kitchen-cabinet',
    triangles: 19914,
    fileSize: '1.2 MB',
    notes: 'CC0 通用模型；发布文件包围盒约 1790×1890×1340 mm，不代表实物商品尺寸。软件初始摆放尺寸为房车布局参考值，请按实际需求调整。'
  },
  {
    id: 'mint-mini-fridge',
    name: '迷你冰箱（Mini Fridge）',
    description: '浅灰蓝色紧凑冰箱外观 · 通用模型',
    category: 'fridge',
    downloadUrl: 'https://cdn.mint.gg/owned-artifacts/f98cc37ed49f7d0d5fdf1259f7d49179bf8a1f7d6f9873a540d4fed42dcbb1b2',
    sourceUrl: 'https://mint.gg/free-3d-models/mini-fridge',
    triangles: 19546,
    fileSize: '1.3 MB',
    notes: 'CC0 通用模型；发布文件包围盒约 1550×1900×1890 mm，不代表实物商品尺寸。软件初始摆放尺寸为房车布局参考值，请按实际需求调整。'
  }
] as const satisfies readonly {
  id: string
  name: string
  description: string
  category: AssetCategory
  downloadUrl: string
  sourceUrl: string
  triangles: number
  fileSize: string
  notes: string
}[]
