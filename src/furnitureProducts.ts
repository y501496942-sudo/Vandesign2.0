import type { AssetCategory } from './assetLibrary'

export type FurnitureProduct = {
  id: string; name: string; category: AssetCategory; widthMm: number; depthMm: number; heightMm: number;
  sourceName: string; sourceUrl: string; license: string; modelStatus: 'paid-pack'; suitability: 'rv-dedicated';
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
  modelStatus:'paid-pack',suitability:'rv-dedicated'
}))
