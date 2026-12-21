import { useMemo, useState } from 'react'
import { Box, Check, ExternalLink, Plus, Search, Upload, X } from 'lucide-react'
import type { StoredAsset } from './assetLibrary'
import { furnitureProducts } from './furnitureProducts'
import type { RemoteCatalogEntry } from './remoteCatalog'

type Props = { assets: StoredAsset[]; onAddAsset: (asset: StoredAsset) => void; onUpload: (file?: File) => void; onClose: () => void; remoteCatalog: readonly RemoteCatalogEntry[]; onDownloadRemote: (entry: RemoteCatalogEntry) => void; remoteImporting: string | null }
const categories = [
  ['all','全部家具'],['bed','床 / 睡铺'],['sofa','沙发 / 卡座'],['cabinet','吊柜 / 储物柜'],
  ['kitchen','厨房模块'],['table','桌 / 升降桌'],['fridge','冰箱'],['bath','卫浴'],['other','设备 / 五金']
] as const
const labelFor = (value?: string) => categories.find(([id])=>id===value)?.[1] || '其他设备'
export default function FurnitureLibrary({assets,onAddAsset,onUpload,onClose,remoteCatalog,onDownloadRemote,remoteImporting}:Props) {
  const [category,setCategory]=useState<string>('all')
  const [query,setQuery]=useState('')
  const [tab,setTab]=useState<'all'|'rv'|'local'>('all')
  const localModels=assets.filter(a=>a.assetType!=='texture')
  const filteredProducts=useMemo(()=>furnitureProducts.filter(p=>
    (category==='all'||p.category===category) &&
    (tab==='all'||tab==='rv') &&
    [p.name,p.description,p.sourceName].some(v=>v.toLowerCase().includes(query.trim().toLowerCase()))
  ),[category,query,tab])
  const filteredRemote=remoteCatalog.filter(p=>
    (category==='all'||p.category===category) &&
    (tab==='all'||tab==='rv') &&
    [p.name,p.description].some(v=>v.toLowerCase().includes(query.trim().toLowerCase()))
  )
  const filteredLocal=localModels.filter(a=>
    (category==='all'||(a.metadata?.category||'other')===category) &&
    (tab==='all'||tab==='local') &&
    [a.name,a.metadata?.brand||'',a.metadata?.model||''].some(v=>v.toLowerCase().includes(query.trim().toLowerCase()))
  )
  return <div className="furniture-library-overlay">
    <section className="furniture-library" role="dialog" aria-modal="true" aria-label="房车家具库">
      <header className="fl-header">
        <div><div className="fl-kicker">VANDESIGN 2.0 · ASSET LIBRARY</div><h2>房车家具与设备库</h2><p>{remoteCatalog.length} 个免费 CC0 GLB 模型 · 通用参考与房车专用资源分开标注</p></div>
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
        <nav className="fl-categories"><div className="fl-category-title">家具分类</div>{categories.map(([id,name])=><button key={id} className={category===id?'active':''} onClick={()=>setCategory(id)}>{name}{id==='all'&&<span>{furnitureProducts.length+remoteCatalog.length+localModels.length}</span>}</button>)}</nav>
        <main className="fl-results">
          <div className="fl-results-head"><div><b>{tab==='local'?'我的本地模型':tab==='rv'?'房车专用家具':'全部家具与设备'}</b><small>{filteredProducts.length+filteredRemote.length+filteredLocal.length} 项资源</small></div><span>尺寸单位：mm</span></div>
          {filteredProducts.length+filteredRemote.length+filteredLocal.length===0&&<div className="fl-empty">没有找到匹配资源。可以调整搜索词或导入自己的 GLB 模型。</div>}
          <div className="fl-grid">
            {filteredProducts.map(p=><article className="fl-card" key={p.id}>
              <div className="fl-card-visual"><div className="fl-visual-icon"><Box size={34}/></div><span className="fl-type">房车专用</span></div>
              <div className="fl-card-content"><div className="fl-card-category">{labelFor(p.category)}</div><h3>{p.name}</h3><p>{p.description}</p>
                <div className="fl-dimensions"><span>{p.dimensionLabels?.[0]??'长'} <b>{p.widthMm??'—'}</b></span><span>{p.dimensionLabels?.[1]??'宽'} <b>{p.depthMm??'—'}</b></span><span>{p.dimensionLabels?.[2]??'高'} <b>{p.heightMm??'—'}</b></span></div>
                <div className="fl-status"><span className={`fl-status-dot ${p.modelStatus==="product-data"?"ready":p.modelStatus==="step-source"?"cad":"paid"}`}/>{p.availabilityLabel}</div>
                <div className="fl-card-actions"><a href={p.sourceUrl} target="_blank" rel="noreferrer">{p.modelStatus==="product-data"?"查看官方产品":p.modelStatus==="step-source"?"查看厂商CAD":"查看模型资源"} <ExternalLink size={13}/></a><button disabled title="目前没有已授权且已转换为GLB的模型文件">{p.modelStatus==="product-data"?"暂无3D模型":p.modelStatus==="step-source"?"授权待确认":"模型待购买"}</button></div>
              </div>
            </article>)}
            {filteredRemote.map(p=>{const exists=assets.some(a=>a.metadata?.productUrl===p.sourceUrl);return <article className="fl-card" key={p.id}>
              <div className="fl-card-visual local"><div className="fl-visual-icon"><Box size={34}/></div><span className="fl-type local-type">免费 CC0 · GLB</span></div>
              <div className="fl-card-content"><div className="fl-card-category">{labelFor(p.category)} · {p.suitability==='rv-dedicated'?'房车专用':p.suitability==='portable-camping'?'便携露营':'通用参考'}</div><h3>{p.name}</h3><p>{p.description}</p>
                <div className="fl-dimensions"><span>宽 <b>{p.realWidthMm??'—'}</b></span><span>深 <b>{p.realDepthMm??'—'}</b></span><span>高 <b>{p.realHeightMm??'—'}</b></span></div>
                <div className="fl-status"><span className="fl-status-dot ready"/>CC0 许可 · {p.fileSize} · 免费下载</div>
                <div className="fl-card-actions"><a href={p.sourceUrl} target="_blank" rel="noreferrer">查看模型与许可 <ExternalLink size={13}/></a><button disabled={exists||remoteImporting!==null} onClick={()=>onDownloadRemote(p)}><Plus size={13}/>{exists?'已入库':remoteImporting===p.id?'下载中…':'下载并加入设计'}</button></div>
              </div>
            </article>})}
            {filteredLocal.map(a=><article className="fl-card" key={a.id}>
              <div className="fl-card-visual local"><div className="fl-visual-icon"><Box size={34}/></div><span className="fl-type local-type"><Check size={12}/>本地模型</span></div>
              <div className="fl-card-content"><div className="fl-card-category">{labelFor(a.metadata?.category)}</div><h3>{a.name}</h3><p>{[a.metadata?.brand,a.metadata?.model].filter(Boolean).join(' · ')||'品牌和型号待补充'}</p>
                <div className="fl-dimensions"><span>长 <b>{a.metadata?.realWidthMm??'—'}</b></span><span>宽 <b>{a.metadata?.realDepthMm??'—'}</b></span><span>高 <b>{a.metadata?.realHeightMm??'—'}</b></span></div>
                <div className="fl-status"><span className="fl-status-dot ready"/>已保存在本机 · GLB</div>
                <div className="fl-card-actions"><span className="fl-license">{a.metadata?.suitability==='rv-dedicated'?'房车专用':a.metadata?.suitability==='portable-camping'?'便携露营':'适用性待核实'}</span><button onClick={()=>{onAddAsset(a);onClose()}}><Plus size={13}/>加入设计</button></div>
              </div>
            </article>)}
          </div>
          <div className="fl-footnote">说明：目录已移除付费模型，仅列出有明确免费许可的CC0模型、厂商CAD来源和真实商品尺寸资料。只有已授权并实际导入的GLB才可加入设计；STEP/CAD目前仅提供厂商来源入口，未核实再分发许可前不会复制到本站。商品尺寸来自官方产品资料，不能误认为3D模型。</div>
        </main>
      </div>
    </section>
  </div>
}
