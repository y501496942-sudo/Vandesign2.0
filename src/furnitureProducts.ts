import type { AssetCategory } from './assetLibrary'

export type FurnitureProduct = {
  id: string; name: string; category: AssetCategory; widthMm?: number; depthMm?: number; heightMm?: number;
  sourceName: string; sourceUrl: string; license: string; modelStatus: 'paid-pack' | 'step-source' | 'product-data'; suitability: 'rv-dedicated'; availabilityLabel: string; confidence: 'source-dimensions' | 'source-model' | 'catalog-reference'; dimensionLabels?: [string,string,string];
  description: string;
}
const packUrl = 'https://capturedworlds.com/packs/rv-camper-interior/'
const rows: Array<[string,string,string,number,number,number,string]> = [
  ['dinette-booth','房车卡座餐椅','sofa',1610,1120,1060,'带储物空间的固定式餐区座椅'],
  ['galley-strip','房车一体式厨房柜','kitchen',2200,610,1950,'紧凑型厨房模块'],
  ['cab-over-bunk','驾驶室上方睡铺','bed',2300,1610,800,'额头床 / 头顶睡铺'],
  ['wet-bath-pod','房车整体卫浴舱','bath',1040,1800,1950,'紧凑型湿式卫浴模块'],
  ['cab-cockpit','房车驾驶舱座椅','sofa',2250,1310,1600,'驾驶舱双座区域模型'],
  ['slim-fridge','房车窄体冰箱','fridge',600,630,1600,'窄体车载冰箱外形模型'],
  ['rear-double-bed','房车后部双人床','bed',1560,2010,1100,'后横床 / 双人床模块'],
  ['overhead-locker','房车顶部吊柜','cabinet',2000,420,450,'轻量化吊顶储物柜模块'],
  ['jackknife-sofa','房车折叠沙发床','sofa',1800,700,960,'可展开为床的沙发模型'],
  ['entry-door-wall','房车入口门组件','other',700,470,1950,'带门的入口墙体组件'],
  ['bunk-bed-stack','房车上下铺','bed',890,2000,1700,'双层床铺模块'],
  ['slim-wardrobe','房车窄体衣柜','cabinet',610,1070,1900,'窄体高柜 / 衣柜'],
  ['control-panel-wall','房车控制面板','other',600,50,400,'墙面控制面板组件'],
  ['pedestal-table','房车升降餐桌','table',700,500,700,'单柱支撑餐桌组件'],
  ['service-bay','房车设备舱组件','other',1220,1010,730,'设备舱与管线示意组件'],
  ['roof-fan','房车顶置换气扇','other',600,600,210,'车顶通风设备外形'],
  ['storage-tubs','房车储物箱组','cabinet',810,470,740,'多件式储物箱组件'],
  ['kitchenware-set','房车厨房用品组','other',690,380,230,'厨房用品摆件组合'],
  ['tv-swing-arm','房车电视旋转支架','other',530,470,500,'可摆动电视支架组件'],
  ['battery-inverter-bay','房车电池逆变器舱','other',800,420,370,'电池与逆变器设备舱外形'],
  ['pull-out-pantry','房车抽拉式储物柜','cabinet',300,610,1800,'窄体抽拉式食品储物柜'],
]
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
