import type { AssetCategory } from './assetLibrary'

export type FurnitureProduct = {
  id: string; name: string; category: AssetCategory; widthMm?: number; depthMm?: number; heightMm?: number;
  sourceName: string; sourceUrl: string; license: string; modelStatus: 'step-source' | 'product-data'; suitability: 'rv-dedicated'; availabilityLabel: string; confidence: 'source-dimensions' | 'source-model' | 'catalog-reference'; dimensionLabels?: [string,string,string];
  description: string;
}
export const furnitureProducts: readonly FurnitureProduct[] = rows.map(([id,name,category,widthMm,depthMm,heightMm,description]) => ({
  id,name,category:category as AssetCategory,widthMm,depthMm,heightMm,description,
  sourceName:'Captured Worlds · RV & Camper Interior',
  sourceUrl:packUrl,
  license:'付费资源包；页面标注可商用、无需署名。未购买前不可下载或内置模型。',
  modelStatus:'paid-pack',suitability:'rv-dedicated',availabilityLabel:'付费模型包 · 未购买',confidence:'catalog-reference'
} as FurnitureProduct)).concat([
  {id:'dometic-rcs105p',name:'Dometic RCS 10.5P 压缩式冰箱',category:'fridge' as AssetCategory,widthMm:523,depthMm:555,heightMm:821,description:'83L级别房车压缩式冰箱；官方标称12/24V直流供电。尺寸为产品外形尺寸。',sourceName:'Dometic 官方产品页',sourceUrl:'https://www.dometic.com/en/product/dometic-rcs-10-5p-9630000163',license:'产品资料与尺寸可查；无公开3D模型授权信息，不包含可导入模型。',modelStatus:'product-data' as const,suitability:'rv-dedicated' as const,availabilityLabel:'真实商品 · 官方尺寸 · 无3D模型',confidence:'source-dimensions' as const,dimensionLabels:['宽','深','高'] as [string,string,string]},
  {id:'eastwu-ls-p21-160',name:'Eastwu LS-P21-160 轻量化金属柜门把手',category:'other' as AssetCategory,description:'房车/拖挂专用轻量化金属柜门拉手；官方资源页列有STEP三维文件与PDF图纸。',sourceName:'Eastwu RV & Caravan Hardware',sourceUrl:'https://worldwidervparts.com/downloads/',license:'STEP文件可从厂商资源页查找；再分发/嵌入许可未核实，当前仅登记来源。',modelStatus:'step-source' as const,suitability:'rv-dedicated' as const,availabilityLabel:'厂商STEP可查 · 授权待核实',confidence:'source-model' as const},
  {id:'eastwu-4512h-24',name:'Eastwu 4512H-24 三节静音缓冲抽屉滑轨',category:'other' as AssetCategory,description:'房车家具用三节滚珠抽屉滑轨；厂商列出STEP模型，文件约0.63MB。',sourceName:'Eastwu RV & Caravan Hardware',sourceUrl:'https://worldwidervparts.com/downloads/',license:'STEP文件可从厂商资源页查找；再分发/嵌入许可未核实。',modelStatus:'step-source' as const,suitability:'rv-dedicated' as const,availabilityLabel:'厂商STEP可查 · 授权待核实',confidence:'source-model' as const},
  {id:'eastwu-4512h-10',name:'Eastwu 4512H-10 三节抽屉滑轨',category:'other' as AssetCategory,description:'房车抽屉滑轨；厂商列出STEP模型，文件约0.45MB。',sourceName:'Eastwu RV & Caravan Hardware',sourceUrl:'https://worldwidervparts.com/downloads/',license:'STEP文件可从厂商资源页查找；再分发/嵌入许可未核实。',modelStatus:'step-source' as const,suitability:'rv-dedicated' as const,availabilityLabel:'厂商STEP可查 · 授权待核实',confidence:'source-model' as const},
  {id:'eastwu-fc02',name:'Eastwu FC-02 三角家具连接件',category:'other' as AssetCategory,description:'房车家具柜体连接五金；厂商列出STP模型与安装手册。',sourceName:'Eastwu RV & Caravan Hardware',sourceUrl:'https://worldwidervparts.com/downloads/',license:'STP文件可从厂商资源页查找；再分发/嵌入许可未核实。',modelStatus:'step-source' as const,suitability:'rv-dedicated' as const,availabilityLabel:'厂商STP可查 · 授权待核实',confidence:'source-model' as const},
  {id:'eastwu-fc01',name:'Eastwu FC-01 圆形家具连接件',category:'other' as AssetCategory,description:'房车家具柜体连接五金；厂商列出STP模型与安装手册。',sourceName:'Eastwu RV & Caravan Hardware',sourceUrl:'https://worldwidervparts.com/downloads/',license:'STP文件可从厂商资源页查找；再分发/嵌入许可未核实。',modelStatus:'step-source' as const,suitability:'rv-dedicated' as const,availabilityLabel:'厂商STP可查 · 授权待核实',confidence:'source-model' as const},
  {id:'eastwu-hk01',name:'Eastwu HK-01 ABS衣帽挂钩',category:'other' as AssetCategory,description:'房车内饰用ABS挂钩；厂商列出STP模型。',sourceName:'Eastwu RV & Caravan Hardware',sourceUrl:'https://worldwidervparts.com/downloads/',license:'STP文件可从厂商资源页查找；再分发/嵌入许可未核实。',modelStatus:'step-source' as const,suitability:'rv-dedicated' as const,availabilityLabel:'厂商STP可查 · 授权待核实',confidence:'source-model' as const}
])
