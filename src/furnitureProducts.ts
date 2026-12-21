import type { AssetCategory } from './assetLibrary'

export type FurnitureProduct = {
  id: string; name: string; category: AssetCategory; widthMm?: number; depthMm?: number; heightMm?: number;
  sourceName: string; sourceUrl: string; license: string; modelStatus: 'step-source' | 'product-data'; suitability: 'rv-dedicated'; availabilityLabel: string; confidence: 'source-dimensions' | 'source-model' | 'catalog-reference'; dimensionLabels?: [string,string,string];
  description: string;
}

// This list contains product/CAD references only. Downloadable free GLB models
// are curated separately in remoteCatalog.ts and can be imported into the local library.
export const furnitureProducts: readonly FurnitureProduct[] = [
  {id:'dometic-rcs105p',name:'Dometic RCS 10.5P 压缩式冰箱',category:'fridge',widthMm:523,depthMm:555,heightMm:821,description:'房车压缩式冰箱；官方标称12/24V直流供电。官方产品页尺寸。',sourceName:'Dometic 官方产品页',sourceUrl:'https://www.dometic.com/en/product/dometic-rcs-10-5p-9630000163',license:'产品资料与尺寸可查；无公开3D模型授权信息，不包含可导入模型。',modelStatus:'product-data',suitability:'rv-dedicated',availabilityLabel:'真实商品 · 官方尺寸 · 无3D模型',confidence:'source-dimensions',dimensionLabels:['宽','深','高']},
  {id:'eastwu-ls-p21-160',name:'Eastwu LS-P21-160 轻量化金属柜门把手',category:'other',description:'房车/拖挂专用轻量化金属柜门拉手；厂商资源页列有STEP三维文件与PDF图纸。',sourceName:'Eastwu RV & Caravan Hardware',sourceUrl:'https://worldwidervparts.com/downloads/',license:'厂商提供STEP来源；再分发/嵌入许可未核实，不能作为已授权模型下载。',modelStatus:'step-source',suitability:'rv-dedicated',availabilityLabel:'厂商STEP来源 · 授权待核实',confidence:'source-model'},
  {id:'eastwu-4512h-24',name:'Eastwu 4512H-24 三节静音缓冲抽屉滑轨',category:'other',description:'房车家具用三节滚珠抽屉滑轨；厂商列有STEP模型。',sourceName:'Eastwu RV & Caravan Hardware',sourceUrl:'https://worldwidervparts.com/downloads/',license:'厂商提供STEP来源；再分发/嵌入许可未核实。',modelStatus:'step-source',suitability:'rv-dedicated',availabilityLabel:'厂商STEP来源 · 授权待核实',confidence:'source-model'},
  {id:'eastwu-4512h-10',name:'Eastwu 4512H-10 三节抽屉滑轨',category:'other',description:'房车抽屉滑轨；厂商列有STEP模型。',sourceName:'Eastwu RV & Caravan Hardware',sourceUrl:'https://worldwidervparts.com/downloads/',license:'厂商提供STEP来源；再分发/嵌入许可未核实。',modelStatus:'step-source',suitability:'rv-dedicated',availabilityLabel:'厂商STEP来源 · 授权待核实',confidence:'source-model'},
  {id:'eastwu-fc02',name:'Eastwu FC-02 三角家具连接件',category:'other',description:'房车家具柜体连接五金；厂商列有STP模型与安装手册。',sourceName:'Eastwu RV & Caravan Hardware',sourceUrl:'https://worldwidervparts.com/downloads/',license:'厂商提供STP来源；再分发/嵌入许可未核实。',modelStatus:'step-source',suitability:'rv-dedicated',availabilityLabel:'厂商STP来源 · 授权待核实',confidence:'source-model'},
  {id:'eastwu-fc01',name:'Eastwu FC-01 圆形家具连接件',category:'other',description:'房车家具柜体连接五金；厂商列有STP模型与安装手册。',sourceName:'Eastwu RV & Caravan Hardware',sourceUrl:'https://worldwidervparts.com/downloads/',license:'厂商提供STP来源；再分发/嵌入许可未核实。',modelStatus:'step-source',suitability:'rv-dedicated',availabilityLabel:'厂商STP来源 · 授权待核实',confidence:'source-model'},
  {id:'eastwu-hk01',name:'Eastwu HK-01 ABS衣帽挂钩',category:'other',description:'房车内饰用ABS挂钩；厂商列有STP模型。',sourceName:'Eastwu RV & Caravan Hardware',sourceUrl:'https://worldwidervparts.com/downloads/',license:'厂商提供STP来源；再分发/嵌入许可未核实。',modelStatus:'step-source',suitability:'rv-dedicated',availabilityLabel:'厂商STP来源 · 授权待核实',confidence:'source-model'}
]
