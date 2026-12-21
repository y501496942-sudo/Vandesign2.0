import { useMemo, useState } from 'react'
import { Box, Check, ExternalLink, Plus, Search, Upload, X } from 'lucide-react'
import type { StoredAsset } from './assetLibrary'
import { furnitureProducts } from './furnitureProducts'

type Props = { assets: StoredAsset[]; onAddAsset: (asset: StoredAsset) => void; onUpload: (file?: File) => void; onClose: () => void }
const categories = [
  ['all','全部家具'],['bed','床 / 睡铺'],['sofa','沙发 / 卡座'],['cabinet','吊柜 / 储物柜'],
  ['kitchen','厨房模块'],['table','桌 / 升降桌'],['fridge','冰箱'],['bath','卫浴'],['other','设备 / 五金']
] as const
const labelFor = (value?: string) => categories.find(([id])=>id===value)?.[1] || '其他设备'
export default function FurnitureLibrary({assets,onAddAsset,onUpload,onClose}:Props) {
  const [category,setCategory]=useState<string>('all')
  const [query,setQuery]=useState('')
  const [tab,setTab]=useState<'all'|'rv'|'local'>('all')
  const localModels=assets.filter(a=>a.assetType!=='texture')
  const filteredProducts=useMemo(()=>furnitureProducts.filter(p=>
    (category==='all'||p.category===category) &&
    (tab==='all'||tab==='rv') &&
    [p.name,p.description,p.sourceName].some(v=>v.toLowerCase().includes(query.trim().toLowerCase()))
  ),[category,query,tab])
  const filteredLocal=localModels.filter(a=>
    (category==='all'||(a.metadata?.category||'other')===category) &&
    (tab==='all'||tab==='local') &&
    [a.name,a.metadata?.brand||'',a.metadata?.model||''].some(v=>v.toLowerCase().includes(query.trim().toLowerCase()))
  )
  return <div className="furniture-library-overlay">
    <section className="furniture-library" role="dialog" aria-modal="true" aria-label="房车家具库">
      <header className="fl-header">
        <div><div className="fl-kicker">VANDESIGN 2.0 · ASSET LIBRARY</div><h2>房车家具与设备库</h2><p>真实房车家具资源目录 · 模型状态与授权信息透明标注</p></div>
        <button className="fl-close" onClick={onClose} aria-label="关闭家具库"><X size={21}/></button>
      </header>
      <div className="fl-toolbar">
        <div className="fl-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜索家具、设备、品牌或型号"/></div>
        <label className="fl-upload"><Upload size={15}/>导入自己的 GLB<input type="file" accept=".glb,model/gltf-binary" onChange={e=>{onUpload(e.target.files?.[0]);e.currentTarget.value=''}}/></label>
      </div>
      <div className="fl-tabs">
        <button className={tab==='all'?'active':''} onClick={()=>setTab('all')}>全部资源</button>
        <button className={tab==='rv'?'active':''} onClick={()=>setTab('rv')}>房车专用资源</button>
        <button className={tab==='local'?'active':''} onClick={()=>setTab('local')}>我的本地模型 ({localModels.length})</button>
      </div>
      <div className="fl-body">
        <nav className="fl-categories"><div className="fl-category-title">家具分类</div>{categories.map(([id,name])=><button key={id} className={category===id?'active':''} onClick={()=>setCategory(id)}>{name}{id==='all'&&<span>{furnitureProducts.length+localModels.length}</span>}</button>)}</nav>
        <main className="fl-results">
          <div className="fl-results-head"><div><b>{tab==='local'?'我的本地模型':tab==='rv'?'房车专用家具':'全部家具与设备'}</b><small>{filteredProducts.length+filteredLocal.length} 项资源</small></div><span>尺寸单位：mm</span></div>
          {filteredProducts.length+filteredLocal.length===0&&<div className="fl-empty">没有找到匹配资源。可以调整搜索词或导入自己的 GLB 模型。</div>}
          <div className="fl-grid">
            {filteredProducts.map(p=><article className="fl-card" key={p.id}>
              <div className="fl-card-visual"><div className="fl-visual-icon"><Box size={34}/></div><span className="fl-type">房车专用</span></div>
              <div className="fl-card-content"><div className="fl-card-category">{labelFor(p.category)}</div><h3>{p.name}</h3><p>{p.description}</p>
                <div className="fl-dimensions"><span>长 <b>{p.widthMm}</b></span><span>宽 <b>{p.depthMm}</b></span><span>高 <b>{p.heightMm}</b></span></div>
                <div className="fl-status"><span className="fl-status-dot paid"/>付费 3D 模型包 · 尚未购买</div>
                <div className="fl-card-actions"><a href={p.sourceUrl} target="_blank" rel="noreferrer">查看模型资源 <ExternalLink size={13}/></a><button disabled title="购买并下载模型后，可导入并放入设计空间">模型待授权</button></div>
              </div>
            </article>)}
            {filteredLocal.map(a=><article className="fl-card" key={a.id}>
              <div className="fl-card-visual local"><div className="fl-visual-icon"><Box size={34}/></div><span className="fl-type local-type"><Check size={12}/>本地模型</span></div>
              <div className="fl-card-content"><div className="fl-card-category">{labelFor(a.metadata?.category)}</div><h3>{a.name}</h3><p>{[a.metadata?.brand,a.metadata?.model].filter(Boolean).join(' · ')||'品牌和型号待补充'}</p>
                <div className="fl-dimensions"><span>长 <b>{a.metadata?.realWidthMm??'—'}</b></span><span>宽 <b>{a.metadata?.realDepthMm??'—'}</b></span><span>高 <b>{a.metadata?.realHeightMm??'—'}</b></span></div>
                <div className="fl-status"><span className="fl-status-dot ready"/>已保存在本机 · GLB</div>
                <div className="fl-card-actions"><span className="fl-license">{a.metadata?.suitability==='rv-dedicated'?'房车专用':a.metadata?.suitability==='portable-camping'?'便携露营':'适用性待核实'}</span><button onClick={()=>{onAddAsset(a);onClose()}}><Plus size={13}/>加入设计</button></div>
              </div>
            </article>)}
          </div>
          <div className="fl-footnote">说明：目录中的 21 项房车内饰模型来自同一个付费资源包，当前仅登记真实品类与页面公开尺寸，尚未购买或下载模型，因此不会伪装成已入库、可直接拖入的 3D 模型。导入并核对授权的 GLB 会显示在“我的本地模型”中。</div>
        </main>
      </div>
    </section>
  </div>
}
