import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Grid, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import ImportedModel from './ImportedModel'
import { remoteCatalog } from './remoteCatalog'
import FurnitureLibrary from './FurnitureLibrary'
import { exportPlanSvg, exportElevationSvg } from './exportPlan'
import { decodeBuffer, encodeBuffer, listAssets, putAsset, validateGlbBuffer, type StoredAsset, type AssetMetadata } from './assetLibrary'
import {
  Armchair, BedDouble, Box, Check, ChevronDown, CircleHelp, Download, Eye, FilePlus2,
  Grid2X2, Layers3, LayoutDashboard, Lightbulb, Menu, MoreHorizontal, Move3D,
  PanelTop, Plus, RotateCcw, Save, Settings2, Sofa, Sparkles, Square, Trash2,
  Upload, Utensils, WashingMachine, X
} from 'lucide-react'

type ModuleKind = 'bed' | 'sofa' | 'kitchen' | 'cabinet' | 'table' | 'fridge' | 'bath' | 'imported'
type ModuleItem = { id: string; kind: ModuleKind; name: string; x: number; z: number; w: number; d: number; h: number; elevation?: number; rotation: number; assetId?: string; color?: string }
type VehicleType = 'van' | 'box' | 'bus' | 'trailer'
type Project = { name: string; length: number; width: number; height: number; wall: number; modules: ModuleItem[]; vehicleType?: VehicleType; wheelbase?: number; frontOverhang?: number; rearOverhang?: number; dataConfidence?: 'generic' | 'measured' | 'manufacturer'; sideDoorX?: number; sideDoorWidth?: number; sideDoorHeight?: number; windowX?: number; windowWidth?: number; windowHeight?: number; showSideWindows?: boolean; doorSwingEnabled?: boolean; floorColor?: string; wallColor?: string; ceilingColor?: string; floorFinish?: string; wallFinish?: string; ceilingFinish?: string; floorTextureId?: string; wallTextureId?: string; ceilingTextureId?: string }
const vehicleTemplates: Record<VehicleType, { label: string; length: number; width: number; height: number; wheelbase: number; frontOverhang: number; rearOverhang: number }> = {
  van: { label: '厢式货车 / Van', length: 5.99, width: 2.05, height: 1.95, wheelbase: 3.75, frontOverhang: 0.95, rearOverhang: 1.25 },
  box: { label: '箱式货车 / Box truck', length: 6.5, width: 2.15, height: 2.1, wheelbase: 3.8, frontOverhang: 1.05, rearOverhang: 1.65 },
  bus: { label: '巴士 / 客车', length: 7, width: 2.25, height: 2, wheelbase: 4.2, frontOverhang: 1.35, rearOverhang: 1.45 },
  trailer: { label: '拖挂式房车 / Trailer', length: 6.5, width: 2.3, height: 2, wheelbase: 4.2, frontOverhang: 1.1, rearOverhang: 1.2 },
}
const catalog: { kind: ModuleKind; name: string; detail: string; w: number; d: number; h: number; icon: typeof BedDouble; color: string }[] = [
  { kind: 'bed', name: '横置双人床', detail: '睡眠区 · 1900 × 1350', w: 1.9, d: 1.35, h: .48, icon: BedDouble, color: '#c7b39a' },
  { kind: 'sofa', name: '双人卡座', detail: '休息区 · 1450 × 720', w: 1.45, d: .72, h: .82, icon: Sofa, color: '#899b91' },
  { kind: 'kitchen', name: '一体式厨房', detail: '厨房 · 1500 × 600', w: 1.5, d: .6, h: .9, icon: Utensils, color: '#aa8b6c' },
  { kind: 'cabinet', name: '吊顶储物柜', detail: '收纳 · 1200 × 350', w: 1.2, d: .35, h: .38, icon: PanelTop, color: '#b89a75' },
  { kind: 'table', name: '升降餐桌', detail: '多功能 · 900 × 600', w: .9, d: .6, h: .72, icon: Square, color: '#a88968' },
  { kind: 'fridge', name: '房车冰箱', detail: '电器 · 550 × 550', w: .55, d: .55, h: 1.05, icon: Box, color: '#a8b2b4' },
  { kind: 'bath', name: '独立卫浴', detail: '湿区 · 900 × 900', w: .9, d: .9, h: 1.85, icon: WashingMachine, color: '#aab9b6' },
]
const elevationPresets = [
  { value: '0', label: '地面安装 · 0 mm' },
  { value: '350', label: '抬高床台 / 储物平台 · 350 mm' },
  { value: '850', label: '厨房台面 / 工作台 · 850 mm' },
  { value: '1250', label: '吊柜 / 高位储物柜 · 1250 mm' },
] as const
const initial: Project = { name: '未命名房车方案', length: 6, width: 2.05, height: 1.95, wall: .045, modules: [], vehicleType: 'van', wheelbase: 3.75, frontOverhang: .95, rearOverhang: 1.25, dataConfidence: 'generic', sideDoorX: .12, sideDoorWidth: .82, sideDoorHeight: 1.48, windowX: -1.1, windowWidth: .95, windowHeight: .42, showSideWindows: true, floorColor: '#b69b7c', wallColor: '#e9e7df', ceilingColor: '#d8d4ca' }
const uid = () => Math.random().toString(36).slice(2, 10)
const mm = (v: number) => Math.round(v * 1000)
type LayoutIssue = { id: string; relatedId?: string; text: string; kind: 'boundary' | 'collision' | 'volume-collision' | 'height-boundary' | 'door-swing' | 'window-block' }
function footprint(item: ModuleItem) {
  const c = Math.cos(item.rotation), s = Math.sin(item.rotation)
  return [[-item.w/2,-item.d/2],[item.w/2,-item.d/2],[item.w/2,item.d/2],[-item.w/2,item.d/2]].map(([x,z]) => [item.x + x*c + z*s, item.z - x*s + z*c] as [number,number])
}
function overlaps(a: [number,number][], b: [number,number][]) {
  for (const poly of [a,b]) for (let i=0;i<poly.length;i++) {
    const p=poly[i], q=poly[(i+1)%poly.length], axis=[-(q[1]-p[1]),q[0]-p[0]]
    const pa=a.map(v=>v[0]*axis[0]+v[1]*axis[1]), pb=b.map(v=>v[0]*axis[0]+v[1]*axis[1])
    if (Math.max(...pa)<=Math.min(...pb)+.001 || Math.max(...pb)<=Math.min(...pa)+.001) return false
  }
  return true
}
function doorSwingPolygon(project: Project, side: number): [number,number][] {
  const hingeX = (project.sideDoorX ?? .12) - (project.sideDoorWidth ?? .82) / 2
  const innerZ = side * (project.width / 2 - project.wall)
  const radius = Math.max(.45, Math.min(project.sideDoorWidth ?? .82, 1.2))
  const points: [number,number][] = [[hingeX, innerZ]]
  for (let i=0;i<=12;i++) { const a=i/12*Math.PI/2; points.push([hingeX + radius*Math.cos(a), innerZ - side*radius*Math.sin(a)]) }
  return points
}
function measureWalkway(project: Project) {
  let narrowest: { width:number; a:string; b:string; x:number; z:number; length:number; angle:number } | null = null
  const axes=(m:ModuleItem)=>[{u:[Math.cos(m.rotation),-Math.sin(m.rotation)] as [number,number],v:[Math.sin(m.rotation),Math.cos(m.rotation)] as [number,number],hu:m.w/2,hv:m.d/2}]
  const dot=(a:[number,number],b:[number,number])=>a[0]*b[0]+a[1]*b[1]
  for(let i=0;i<project.modules.length;i++) for(let j=i+1;j<project.modules.length;j++) {
    const a=project.modules[i],b=project.modules[j],aa=axes(a)[0],bb=axes(b)[0]
    const candidates=[{along:aa.u,normal:aa.v,ha:aa.hu,na:aa.hv,hb:Math.abs(dot(bb.u,aa.u))*bb.hu+Math.abs(dot(bb.v,aa.u))*bb.hv,nb:Math.abs(dot(bb.u,aa.v))*bb.hu+Math.abs(dot(bb.v,aa.v))*bb.hv},{along:aa.v,normal:aa.u,ha:aa.hv,na:aa.hu,hb:Math.abs(dot(bb.u,aa.v))*bb.hu+Math.abs(dot(bb.v,aa.v))*bb.hv,nb:Math.abs(dot(bb.u,aa.u))*bb.hu+Math.abs(dot(bb.v,aa.u))*bb.hv}]
    for(const c of candidates) {
      const parallel=Math.max(Math.abs(dot(c.along,bb.u)),Math.abs(dot(c.along,bb.v)))
      if(parallel<Math.cos(10*Math.PI/180)) continue
      const delta:[number,number]=[b.x-a.x,b.z-a.z]
      const alongCenter=dot(delta,c.along)
      const alongOverlap=c.ha+c.hb-Math.abs(alongCenter)
      const signedNormal=dot(delta,c.normal)
      const width=Math.abs(signedNormal)-c.na-c.nb
      if(alongOverlap>0.05 && width>=0 && (!narrowest || width<narrowest.width)) {
        const midAlong=alongCenter/2
        const midNormal=Math.sign(signedNormal||1)*(c.na+width/2)
        narrowest={width,a:a.name,b:b.name,x:a.x+c.along[0]*midAlong+c.normal[0]*midNormal,z:a.z+c.along[1]*midAlong+c.normal[1]*midNormal,length:alongOverlap,angle:Math.atan2(c.along[1],c.along[0])}
      }
    }
  }
  return narrowest
}
function findWindowObstructions(project: Project): LayoutIssue[] {
  if(project.showSideWindows===false) return []
  const issues:LayoutIssue[]=[]
  const windows=[project.windowX??-1.1, project.length*.35]
  const winW=project.windowWidth??.95, winH=project.windowHeight??.42
  const bottom=project.height*.72-winH/2, top=project.height*.72+winH/2
  for(const item of project.modules) {
    if((item.elevation ?? 0) + item.h <= bottom || top <= (item.elevation ?? 0)) continue
    const poly=footprint(item)
    const nearLeft=poly.some(([,z])=>z<=-project.width/2+project.wall+.12)
    const nearRight=poly.some(([,z])=>z>=project.width/2-project.wall-.12)
    const minX=Math.min(...poly.map(p=>p[0])),maxX=Math.max(...poly.map(p=>p[0]))
    if((nearLeft||nearRight)&&windows.some(x=>maxX>x-winW/2&&minX<x+winW/2)) issues.push({id:item.id,kind:'window-block',text:item.name+' 可能遮挡侧窗区域（需核对实际窗台高度）'})
  }
  return issues
}
function validateLayout(project: Project): LayoutIssue[] {
  const issues: LayoutIssue[]=[]
  const minX=-project.length/2+project.wall, maxX=project.length/2-project.wall
  const minZ=-project.width/2+project.wall, maxZ=project.width/2-project.wall
  const shapes=project.modules.map(item=>({item,points:footprint(item)}))
  for (const shape of shapes) {
    if (shape.points.some(([x,z])=>x<minX||x>maxX||z<minZ||z>maxZ))
      issues.push({id:shape.item.id,kind:'boundary',text:shape.item.name+' 超出车厢内部边界'})
    const base = shape.item.elevation ?? 0
    if (base < -0.001 || base + shape.item.h > project.height + 0.001)
      issues.push({id:shape.item.id,kind:'height-boundary',text:shape.item.name+' 超出车厢内部高度范围'})
  }
  issues.push(...findWindowObstructions(project))
  if (project.doorSwingEnabled !== false) for (const side of [-1,1]) {
    const swing=doorSwingPolygon(project,side)
    for(const shape of shapes) if(overlaps(swing,shape.points)) issues.push({id:shape.item.id,kind:'door-swing',text:shape.item.name+' 进入侧门假设开启扫掠区'})
  }
  for (let i=0;i<shapes.length;i++) for(let j=i+1;j<shapes.length;j++) {
    if(overlaps(shapes[i].points,shapes[j].points)) {
      issues.push({id:shapes[i].item.id,relatedId:shapes[j].item.id,kind:'collision',text:shapes[i].item.name+' 与 '+shapes[j].item.name+' 平面占地重叠'})
      const aBase = shapes[i].item.elevation ?? 0, bBase = shapes[j].item.elevation ?? 0
      const verticalOverlap = aBase < bBase + shapes[j].item.h - 0.001 && bBase < aBase + shapes[i].item.h - 0.001
      if(verticalOverlap) issues.push({id:shapes[i].item.id,relatedId:shapes[j].item.id,kind:'volume-collision',text:shapes[i].item.name+' 与 '+shapes[j].item.name+' 三维空间发生重叠'})
    }
  }
  return issues
}
function measureClearances(project: Project, item: ModuleItem) {
  const extent = (m: ModuleItem) => ({
    x: (Math.abs(Math.cos(m.rotation)) * m.w + Math.abs(Math.sin(m.rotation)) * m.d) / 2,
    z: (Math.abs(Math.sin(m.rotation)) * m.w + Math.abs(Math.cos(m.rotation)) * m.d) / 2,
  })
  const e = extent(item)
  const minX = -project.length / 2 + project.wall, maxX = project.length / 2 - project.wall
  const minZ = -project.width / 2 + project.wall, maxZ = project.width / 2 - project.wall
  let nearest: { id: string; name: string; distance: number } | null = null
  for (const other of project.modules) {
    if (other.id === item.id) continue
    const o = extent(other)
    const dx = Math.max(0, Math.abs(item.x - other.x) - e.x - o.x)
    const dz = Math.max(0, Math.abs(item.z - other.z) - e.z - o.z)
    const distance = Math.hypot(dx, dz)
    if (!nearest || distance < nearest.distance) nearest = { id: other.id, name: other.name, distance }
  }
  return {
    rear: item.x - e.x - minX,
    front: maxX - (item.x + e.x),
    left: item.z - e.z - minZ,
    right: maxZ - (item.z + e.z),
    nearest,
  }
}
function ModuleMesh({ item, active, onSelect, onDragStart, onDragMove, onDragEnd }: { item: ModuleItem; active: boolean; onSelect: () => void; onDragStart: (id: string, x: number, z: number) => void; onDragMove: (id: string, x: number, z: number) => void; onDragEnd: (id: string) => void }) {
  const entry = catalog.find(c => c.kind === item.kind)!
  const material = active ? '#d5a66d' : (item.color || entry.color)
  return <group position={[item.x, item.elevation ?? 0, item.z]} rotation={[0, item.rotation, 0]} onPointerDown={e => { e.stopPropagation(); onSelect(); onDragStart(item.id, e.point.x, e.point.z); (e.nativeEvent.target instanceof HTMLElement) && e.nativeEvent.target.setPointerCapture(e.pointerId) }} onPointerMove={e => { onDragMove(item.id, e.point.x, e.point.z) }} onPointerUp={e => { onDragEnd(item.id); (e.nativeEvent.target instanceof HTMLElement) && e.nativeEvent.target.releasePointerCapture(e.pointerId) }} onPointerCancel={() => onDragEnd(item.id)} onClick={e => { e.stopPropagation(); onSelect() }}>
    <mesh position={[0, item.h / 2, 0]} castShadow receiveShadow>
      <boxGeometry args={[item.w, item.h, item.d]} />
      <meshStandardMaterial color={material} roughness={.72} />
    </mesh>
    {item.kind === 'bed' && <mesh position={[0, item.h + .065, 0]} castShadow><boxGeometry args={[item.w * .97, .13, item.d * .96]} /><meshStandardMaterial color="#eee8df" roughness={.9} /></mesh>}
    {item.kind === 'sofa' && <>
      <mesh position={[0, item.h * .78, -item.d * .42]}><boxGeometry args={[item.w, .48, .14]} /><meshStandardMaterial color="#667c73" /></mesh>
      <mesh position={[-item.w * .44, item.h * .55, 0]}><boxGeometry args={[.13, .4, item.d]} /><meshStandardMaterial color="#667c73" /></mesh>
      <mesh position={[item.w * .44, item.h * .55, 0]}><boxGeometry args={[.13, .4, item.d]} /><meshStandardMaterial color="#667c73" /></mesh>
    </>}
    {item.kind === 'kitchen' && <mesh position={[0, item.h + .025, 0]}><boxGeometry args={[item.w * 1.02, .05, item.d * 1.04]} /><meshStandardMaterial color="#e3ded3" roughness={.3} /></mesh>}
    {item.kind === 'table' && <mesh position={[0, item.h / 2, 0]}><boxGeometry args={[.07, item.h, .07]} /><meshStandardMaterial color="#66513d" /></mesh>}
    {active && <mesh position={[0, .012, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[Math.max(item.w, item.d) * .57, Math.max(item.w, item.d) * .61, 48]} /><meshBasicMaterial color="#c88d4d" /></mesh>}
  </group>
}

type FinishKind = 'plain' | 'wood' | 'stone' | 'vinyl' | 'carpet'
function makeFinishTexture(kind: FinishKind) {
  if (kind === 'plain') return null
  const canvas = document.createElement('canvas')
  canvas.width = 256; canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const base = kind === 'wood' ? '#b99a75' : kind === 'stone' ? '#c9c5bb' : kind === 'carpet' ? '#777b76' : '#b6b1a6'
  ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256)
  if (kind === 'wood') {
    for (let y = 0; y < 256; y += 64) {
      ctx.strokeStyle = 'rgba(70,48,28,.25)'; ctx.lineWidth = 2
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke()
      for (let x = 0; x < 256; x += 128) { ctx.beginPath(); ctx.moveTo(x + (y % 128), y); ctx.lineTo(x + (y % 128), y + 64); ctx.stroke() }
      for (let n = 0; n < 15; n++) {
        const yy = y + 5 + n * 3.5
        ctx.strokeStyle = n % 2 ? 'rgba(255,245,220,.16)' : 'rgba(74,48,25,.13)'
        ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, yy); ctx.bezierCurveTo(70, yy - 4, 160, yy + 4, 256, yy - 2); ctx.stroke()
      }
    }
  } else if (kind === 'stone') {
    ctx.strokeStyle = 'rgba(70,70,65,.12)'; ctx.lineWidth = 2
    for (let x = 0; x <= 256; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke() }
    for (let y = 0; y <= 256; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke() }
    for (let n = 0; n < 180; n++) { ctx.fillStyle = n % 2 ? 'rgba(255,255,255,.12)' : 'rgba(50,50,45,.07)'; ctx.fillRect((n * 73) % 256, (n * 137) % 256, 2, 2) }
  } else if (kind === 'carpet') {
    for (let y = 0; y < 256; y += 3) for (let x = 0; x < 256; x += 3) { ctx.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,.10)' : 'rgba(20,25,20,.10)'; ctx.fillRect(x, y, 1, 1) }
  } else {
    for (let x = 0; x < 256; x += 8) { ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fillRect(x, 0, 1, 256) }
    for (let y = 0; y < 256; y += 32) { ctx.fillStyle = 'rgba(50,45,35,.06)'; ctx.fillRect(0, y, 256, 1) }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.repeat.set(kind === 'wood' ? 3 : 2, 2)
  return texture
}
function Vehicle({ project, modules, selected, onSelect, assets, onDragStart, onDragMove, onDragEnd, onModelError }: { project: Project; modules: ModuleItem[]; selected: string | null; onSelect: (id: string) => void; assets: StoredAsset[]; onDragStart: (id: string, x: number, z: number) => void; onDragMove: (id: string, x: number, z: number) => void; onDragEnd: (id: string) => void; onModelError: (name: string, message: string) => void }) {
  const L = project.length, W = project.width, H = project.height, T = project.wall
  const floorTexture = useMemo(() => makeFinishTexture((project.floorFinish || 'plain') as FinishKind), [project.floorFinish])
  const wallTexture = useMemo(() => makeFinishTexture((project.wallFinish || 'plain') as FinishKind), [project.wallFinish])
  const ceilingTexture = useMemo(() => makeFinishTexture((project.ceilingFinish || 'plain') as FinishKind), [project.ceilingFinish])
  const [customTextures, setCustomTextures] = useState<Record<string, THREE.Texture>>({})
  useEffect(() => {
    let alive = true
    const created: Record<string, THREE.Texture> = {}
    Promise.all(assets.filter(a => a.assetType === 'texture').map(async asset => {
      try {
        const bitmap = await createImageBitmap(new Blob([asset.bytes], { type: asset.mimeType || 'image/png' }))
        const texture = new THREE.CanvasTexture(bitmap)
        texture.colorSpace = THREE.SRGBColorSpace
        texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.RepeatWrapping
        texture.repeat.set(2, 2)
        created[asset.id] = texture
      } catch { /* ignore unsupported or damaged image files */ }
    })).then(() => { if (alive) setCustomTextures(created); else Object.values(created).forEach(t => t.dispose()) })
    return () => { alive = false; Object.values(created).forEach(t => t.dispose()) }
  }, [assets])
  const floorMap = (project.floorTextureId && customTextures[project.floorTextureId]) || floorTexture
  const wallMap = (project.wallTextureId && customTextures[project.wallTextureId]) || wallTexture
  const ceilingMap = (project.ceilingTextureId && customTextures[project.ceilingTextureId]) || ceilingTexture
  const WB = Math.min(L - .4, Math.max(.5, project.wheelbase ?? L * .56))
  const doorX = Math.max(-L / 2 + .5, Math.min(L / 2 - .5, project.sideDoorX ?? L * .12))
  const doorW = Math.max(.45, Math.min(project.sideDoorWidth ?? .82, L - .5))
  const doorH = Math.max(.8, Math.min(project.sideDoorHeight ?? 1.48, H - .15))
  const winX = Math.max(-L / 2 + .35, Math.min(L / 2 - .35, project.windowX ?? -L * .22))
  const winW = Math.max(.3, Math.min(project.windowWidth ?? .95, L - .5))
  const winH = Math.max(.2, Math.min(project.windowHeight ?? .42, H - .3))
  return <>
    <ambientLight intensity={1.15} />
    <directionalLight position={[5, 9, 6]} intensity={2.1} castShadow shadow-mapSize={[2048, 2048]} />
    <directionalLight position={[-5, 5, -4]} intensity={.65} />
    <mesh position={[0, -.06, 0]} receiveShadow><boxGeometry args={[L + .3, .12, W + .3]} /><meshStandardMaterial color="#c8bda9" roughness={.9} /></mesh>
    <mesh position={[0, .015, 0]} receiveShadow><boxGeometry args={[L, .07, W]} /><meshStandardMaterial color={project.floorColor || '#b69b7c'} map={floorMap || undefined} roughness={project.floorFinish === 'vinyl' ? .38 : .82} /></mesh>
    <mesh position={[0, H / 2, -W / 2]}><boxGeometry args={[L, H, T]} /><meshStandardMaterial color={project.wallColor || "#e9e7df"} map={wallMap || undefined} transparent opacity={.3} roughness={.9} /></mesh>
    <mesh position={[-L / 2, H / 2, 0]}><boxGeometry args={[T, H, W]} /><meshStandardMaterial color="#e9e7df" transparent opacity={.3} /></mesh>
    <mesh position={[L / 2, H / 2, 0]}><boxGeometry args={[T, H, W]} /><meshStandardMaterial color="#e9e7df" transparent opacity={.3} /></mesh>
    <mesh position={[0, H, 0]}><boxGeometry args={[L, T, W]} /><meshStandardMaterial color={project.ceilingColor || "#d8d4ca"} map={ceilingMap || undefined} transparent opacity={.13} /></mesh>
    {/* Generic camper side details: illustrative door, windows and wheel-arch trims, not OEM geometry. */}
    {[-1, 1].map(side => <group key={'side-details-' + side} position={[0, 0, side * (W / 2 + .018)]}>
      <mesh position={[doorX, doorH / 2 + .08, 0]}>
        <boxGeometry args={[doorW, doorH, .035]} />
        <meshStandardMaterial color="#d7d7d0" roughness={.72} />
      </mesh>
      <mesh position={[doorX, Math.min(H - .22, doorH * .77), side * .021]}>
        <boxGeometry args={[doorW * .72, Math.min(.34, doorH * .24), .012]} />
        <meshStandardMaterial color="#78929a" metalness={.12} roughness={.22} />
      </mesh>
      <mesh position={[doorX + doorW * .34, doorH * .51, side * .025]}>
        <boxGeometry args={[.075, .025, .018]} />
        <meshStandardMaterial color="#777c79" metalness={.55} roughness={.3} />
      </mesh>
      {project.showSideWindows !== false && <mesh position={[winX, H * .72, 0]}>
        <boxGeometry args={[winW, winH, .035]} />
        <meshStandardMaterial color="#78929a" metalness={.12} roughness={.22} />
      </mesh>}
      {project.showSideWindows !== false && <mesh position={[L * .35, H * .72, 0]}>
        <boxGeometry args={[Math.min(.72, winW), winH, .035]} />
        <meshStandardMaterial color="#78929a" metalness={.12} roughness={.22} />
      </mesh>}
      {[-WB / 2, WB / 2].map(x => <mesh key={'arch-' + x} position={[x, .35, side * .008]} rotation={[0, 0, 0]}>
        <torusGeometry args={[.39, .045, 8, 32, Math.PI]} />
        <meshStandardMaterial color="#565b59" roughness={.8} />
      </mesh>)}
    </group>)}
    {[-1, 1].map(side => [-WB / 2, WB / 2].map(x => <group key={side + ':' + x} position={[x, .35, side * (W / 2 + .08)]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh><cylinderGeometry args={[.34, .34, .16, 32]} /><meshStandardMaterial color="#343a3b" roughness={.95} /></mesh>
      <mesh><cylinderGeometry args={[.17, .17, .17, 24]} /><meshStandardMaterial color="#a7aaa5" metalness={.65} roughness={.35} /></mesh>
    </group>))}
    {modules.map(m => m.kind === 'imported' ? (() => { const asset = assets.find(a => a.id === m.assetId); return asset ? <ImportedModel key={m.id} id={m.id} bytes={asset.bytes} x={m.x} z={m.z} w={m.w} d={m.d} h={m.h} elevation={m.elevation ?? 0} rotation={m.rotation} modelRotation={[((asset.metadata?.modelRotationX ?? 0) * Math.PI) / 180, ((asset.metadata?.modelRotationY ?? 0) * Math.PI) / 180, ((asset.metadata?.modelRotationZ ?? 0) * Math.PI) / 180]} active={selected === m.id} onSelect={() => onSelect(m.id)} onDragStart={onDragStart} onDragMove={onDragMove} onDragEnd={onDragEnd} onLoadError={(message) => onModelError(asset.name, message)} /> : null })() : <ModuleMesh key={m.id} item={m} active={selected === m.id} onSelect={() => onSelect(m.id)} onDragStart={onDragStart} onDragMove={onDragMove} onDragEnd={onDragEnd} />)}
    <Grid position={[0, -.125, 0]} args={[16, 16]} cellSize={.5} cellThickness={.5} cellColor="#c9c4b9" sectionSize={2} sectionThickness={1} sectionColor="#a9a194" fadeDistance={18} infiniteGrid />
  </>
}
function App() {
  const [project, setProject] = useState<Project>(() => {
    try { const saved = localStorage.getItem('vandesign2.project'); return saved ? JSON.parse(saved) as Project : initial } catch { return initial }
  })
  const [selected, setSelected] = useState<string | null>(null)
  const [helpOpen, setHelpOpen] = useState(false)
  const [targetGap, setTargetGap] = useState('100')
  const [walkwayThreshold, setWalkwayThreshold] = useState('600')
  const [assets, setAssets] = useState<StoredAsset[]>([])
  const [assetSearch, setAssetSearch] = useState('')
  const [assetCategory, setAssetCategory] = useState('all')
  const [view, setView] = useState<'3d' | 'plan'>('3d')
  const [isDragging3D, setIsDragging3D] = useState(false)
  const [snapEnabled, setSnapEnabled] = useState(true)
  const [snapStep, setSnapStep] = useState(0.05)
  const [alignEnabled, setAlignEnabled] = useState(true)
  const snapValue = (value: number) => snapEnabled ? Math.round(value / snapStep) * snapStep : value
  const snapPosition = (id: string, rawX: number, rawZ: number, modules: ModuleItem[]) => {
    let x = snapValue(rawX), z = snapValue(rawZ)
    if (!alignEnabled) return { x, z }
    const moving = modules.find(m => m.id === id)
    if (!moving) return { x, z }
    const extent = (item: ModuleItem) => ({
      x: (Math.abs(Math.cos(item.rotation)) * item.w + Math.abs(Math.sin(item.rotation)) * item.d) / 2,
      z: (Math.abs(Math.sin(item.rotation)) * item.w + Math.abs(Math.cos(item.rotation)) * item.d) / 2,
    })
    const own = extent(moving)
    const minX = -project.length / 2 + project.wall, maxX = project.length / 2 - project.wall
    const minZ = -project.width / 2 + project.wall, maxZ = project.width / 2 - project.wall
    const nearest = (value: number, candidates: number[]) => {
      const match = candidates.filter(v => Math.abs(v - value) <= 0.04).sort((a,b) => Math.abs(a-value)-Math.abs(b-value))[0]
      return match ?? value
    }
    const xCandidates = [minX + own.x, maxX - own.x]
    const zCandidates = [minZ + own.z, maxZ - own.z]
    for (const other of modules) {
      if (other.id === id) continue
      const e = extent(other)
      const left = other.x - e.x, right = other.x + e.x
      const back = other.z - e.z, front = other.z + e.z
      xCandidates.push(left - own.x, left + own.x, right - own.x, right + own.x)
      zCandidates.push(back - own.z, back + own.z, front - own.z, front + own.z)
    }
    x = nearest(x, xCandidates)
    z = nearest(z, zCandidates)
    return { x, z }
  }
  const [catalogOpen, setCatalogOpen] = useState(true)
  const [furnitureLibraryOpen, setFurnitureLibraryOpen] = useState(false)
  const [notice, setNotice] = useState('本地项目空间已就绪')
  const planShellRef = useRef<HTMLDivElement | null>(null)
  const draggingPlanItem = useRef<{ id: string; offsetX: number; offsetZ: number } | null>(null)
  const dragging3DItem = useRef<{ id: string; offsetX: number; offsetZ: number } | null>(null)
  const start3DDrag = (id: string, px: number, pz: number) => { const item = project.modules.find(m => m.id === id); if (!item) return; dragging3DItem.current = { id, offsetX: item.x - px, offsetZ: item.z - pz }; setIsDragging3D(true) }
  const move3DDrag = (id: string, px: number, pz: number) => { const drag = dragging3DItem.current; if (!drag || drag.id !== id) return; setProject(p => { const pos = snapPosition(id, px + drag.offsetX, pz + drag.offsetZ, p.modules); return { ...p, modules: p.modules.map(m => m.id === id ? { ...m, ...pos } : m) } }) }
  const end3DDrag = (id: string) => { if (dragging3DItem.current?.id === id) { dragging3DItem.current = null; setIsDragging3D(false) } }
  const active = project.modules.find(m => m.id === selected) || null
  const layoutIssues = useMemo(() => validateLayout(project), [project])
  const narrowestWalkway = useMemo(() => measureWalkway(project), [project])
  const activeMeasurements = active ? measureClearances(project, active) : null
  const activeIssues = active ? layoutIssues.filter(issue => issue.id === active.id || issue.relatedId === active.id) : []
  useEffect(() => { setTargetGap(String(mm(activeMeasurements?.nearest?.distance ?? 0))) }, [selected, activeMeasurements?.nearest?.id, activeMeasurements?.nearest?.distance])
  const update = (patch: Partial<Project>) => setProject(p => ({ ...p, ...patch }))
  useEffect(() => { localStorage.setItem('vandesign2.project', JSON.stringify(project)) }, [project])
  useEffect(() => { listAssets().then(setAssets).catch(() => setNotice('本地模型库暂时无法读取')) }, [])
  const add = (kind: ModuleKind) => {
    const c = catalog.find(x => x.kind === kind)!
    const item: ModuleItem = { id: uid(), kind, name: c.name, x: 0, z: 0, w: c.w, d: c.d, h: c.h, elevation: 0, rotation: 0 }
    update({ modules: [...project.modules, item] }); setSelected(item.id); setNotice(c.name + ' 已加入方案')
  }
  const editActive = (patch: Partial<ModuleItem>) => {
    if (!active) return
    update({ modules: project.modules.map(m => m.id === active.id ? { ...m, ...patch } : m) })
  }
  const updateAssetMetadata = async (assetId: string, patch: Partial<AssetMetadata>) => {
    const asset = assets.find(a => a.id === assetId)
    if (!asset) return
    const next = { ...asset, metadata: { ...(asset.metadata || {}), ...patch } }
    try {
      await putAsset(next)
      setAssets(current => current.map(a => a.id === assetId ? next : a))
      setNotice('商品资料已保存到本地模型库')
    } catch { setNotice('商品资料保存失败') }
  }
  const remove = () => { if (!active) return; update({ modules: project.modules.filter(m => m.id !== active.id) }); setSelected(null); setNotice('组件已移除') }
  const applyTargetGap = () => {
    if (!active || !activeMeasurements?.nearest) return
    const target = Number(targetGap) / 1000
    if (!Number.isFinite(target) || target < 0 || target > 5000 / 1000) { setNotice('请输入 0–5000 mm 的有效间距'); return }
    const other = project.modules.find(m => m.id === activeMeasurements.nearest?.id)
    if (!other) return
    const extent = (m: ModuleItem) => ({
      x: (Math.abs(Math.cos(m.rotation)) * m.w + Math.abs(Math.sin(m.rotation)) * m.d) / 2,
      z: (Math.abs(Math.sin(m.rotation)) * m.w + Math.abs(Math.cos(m.rotation)) * m.d) / 2,
    })
    const own = extent(active), theirs = extent(other)
    const centerX = active.x - other.x, centerZ = active.z - other.z
    const gapX = Math.abs(centerX) - own.x - theirs.x
    const gapZ = Math.abs(centerZ) - own.z - theirs.z
    let moveX = 0, moveZ = 0
    if (gapX >= 0 && gapZ >= 0) {
      const current = Math.hypot(gapX, gapZ)
      if (current < .0001) moveX = target
      else { const change = target - current; moveX = Math.sign(centerX || 1) * gapX / current * change; moveZ = Math.sign(centerZ || 1) * gapZ / current * change }
    } else if (gapX >= 0) moveX = Math.sign(centerX || 1) * (target - gapX)
    else if (gapZ >= 0) moveZ = Math.sign(centerZ || 1) * (target - gapZ)
    else if (gapX >= gapZ) moveX = Math.sign(centerX || 1) * (target - gapX)
    else moveZ = Math.sign(centerZ || 1) * (target - gapZ)
    const next = { ...active, x: active.x + moveX, z: active.z + moveZ }
    const points = footprint(next)
    const minX = -project.length / 2 + project.wall, maxX = project.length / 2 - project.wall
    const minZ = -project.width / 2 + project.wall, maxZ = project.width / 2 - project.wall
    if (points.some(([x,z]) => x < minX || x > maxX || z < minZ || z > maxZ)) {
      setNotice('无法达到该间距：调整后家具会超出车厢内部边界'); return
    }
    update({ modules: project.modules.map(m => m.id === active.id ? next : m) })
    setNotice('已调整与“' + other.name + '”的目标间距；请检查布局提示')
  }
  const saveFile = async () => {
    const assetFiles = assets.map(a => ({ id: a.id, name: a.name, createdAt: a.createdAt, metadata: a.metadata, assetType: a.assetType || 'model', mimeType: a.mimeType, base64: encodeBuffer(a.bytes) }))
    const blob = new Blob([JSON.stringify({ ...project, _assetFiles: assetFiles }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob); const a = document.createElement('a')
    a.href = url; a.download = (project.name || 'VanDesign') + '.json'; a.click(); URL.revokeObjectURL(url); setNotice('方案文件已导出')
  }
  const exportElevation = () => {
    const svg = exportElevationSvg(project)
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = (project.name || 'VanDesign') + '-侧视立面.svg'
    a.click()
    URL.revokeObjectURL(url)
    setNotice('侧视立面图已导出（SVG，可继续编辑）')
  }
  const exportPlan = () => {
    const svg = exportPlanSvg(project)
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = (project.name || 'VanDesign') + '-平面布局.svg'
    a.click()
    URL.revokeObjectURL(url)
    setNotice('平面布局图已导出（SVG，可继续编辑）')
  }
  const importFile = (file?: File) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = async () => { try { const raw = JSON.parse(String(reader.result)) as Project & { _assetFiles?: { id: string; name: string; createdAt: number; metadata?: AssetMetadata; assetType?: 'model' | 'texture'; mimeType?: string; base64: string }[] }; if (!raw.length || !raw.width || !Array.isArray(raw.modules)) throw new Error(); for (const item of raw._assetFiles || []) await putAsset({ id: item.id, name: item.name, createdAt: item.createdAt, metadata: item.metadata, assetType: item.assetType || 'model', mimeType: item.mimeType, bytes: decodeBuffer(item.base64) }); const { _assetFiles, ...p } = raw; setProject(p); setAssets(await listAssets()); setSelected(null); setNotice('方案和模型文件导入成功') } catch { setNotice('文件格式不正确，未能导入') } }
    reader.readAsText(file)
  }
  const planItems = useMemo(() => project.modules, [project.modules])
  const addImported = (asset: StoredAsset) => { const category = asset.metadata?.category; const defaults: Record<string, [number,number,number]> = { bed: [1.9,1.35,.48], sofa: [1.45,.72,.82], cabinet: [1,.38,.75], kitchen: [1.2,.6,.9], table: [.9,.6,.72], fridge: [.55,.55,1.05], sink: [.55,.45,.2], cooktop: [.6,.35,.08], hood: [.6,.35,.3], microwave: [.5,.4,.3], bath: [.9,.9,1.85] }; const fallback = defaults[category || ''] || [1,.55,.8]; const w = asset.metadata?.realWidthMm ? asset.metadata.realWidthMm / 1000 : fallback[0]; const d = asset.metadata?.realDepthMm ? asset.metadata.realDepthMm / 1000 : fallback[1]; const h = asset.metadata?.realHeightMm ? asset.metadata.realHeightMm / 1000 : fallback[2]; const item: ModuleItem = { id: uid(), kind: 'imported', assetId: asset.id, name: asset.name, x: 0, z: 0, w, d, h, elevation: 0, rotation: 0 }; update({ modules: [...project.modules, item] }); setSelected(item.id); setNotice(asset.metadata?.realWidthMm ? asset.name + ' 已按来源标注的实物尺寸加入方案' : asset.name + ' 已加入方案；初始尺寸为布局参考值，请按实物规格调整') }
  const uploadModel = async (file?: File) => {
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.glb')) { setNotice('目前只支持单文件 GLB 模型'); return }
    try {
      const bytes = await file.arrayBuffer()
      const validationError = validateGlbBuffer(bytes)
      if (validationError) { setNotice('导入未完成：' + validationError); return }
      const asset: StoredAsset = { id: uid(), name: file.name.replace(/\.glb$/i, ''), bytes, createdAt: Date.now(), assetType: 'model', mimeType: 'model/gltf-binary' }
      await putAsset(asset)
      setAssets(await listAssets())
      addImported(asset)
      setNotice('GLB 2.0 模型已验证并保存到本地家具库')
    } catch { setNotice('模型导入失败，浏览器无法读取该文件') }
  }
  const [remoteImporting, setRemoteImporting] = useState<string | null>(null)
  const downloadRemoteAsset = async (entry: typeof remoteCatalog[number]) => {
    if (assets.some(a => a.metadata?.productUrl === entry.sourceUrl)) { setNotice('该模型已经在本地家具库中'); return }
    setRemoteImporting(entry.id)
    try {
      const response = await fetch(entry.downloadUrl)
      if (!response.ok) throw new Error('download failed')
      const bytes = await response.arrayBuffer()
      const validationError = validateGlbBuffer(bytes)
      if (validationError) throw new Error(validationError)
      const asset: StoredAsset = {
        id: uid(), name: entry.name, bytes, createdAt: Date.now(), assetType: 'model', mimeType: 'model/gltf-binary',
        metadata: { category: entry.category, productUrl: entry.sourceUrl, licenseSource: 'CC0 1.0 Universal；来源页面明确标注可免费使用及再分发', suitability: entry.suitability, mounting: entry.mounting, realWidthMm: entry.realWidthMm, realDepthMm: entry.realDepthMm, realHeightMm: entry.realHeightMm, notes: entry.notes }
      }
      await putAsset(asset)
      const next = await listAssets()
      setAssets(next)
      addImported(asset)
      setNotice(entry.name + ' 已下载并保存到本机家具库')
    } catch {
      setNotice('下载失败：模型源可能暂时不可用，请稍后重试')
    } finally {
      setRemoteImporting(null)
    }
  }
  const uploadTexture = async (file?: File) => {
    if (!file) return
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) { setNotice('材质图片仅支持 JPG、PNG 或 WebP'); return }
    if (file.size > 10 * 1024 * 1024) { setNotice('图片不能超过 10 MB'); return }
    try {
      const bitmap = await createImageBitmap(file)
      const { width, height } = bitmap; bitmap.close()
      if (width > 4096 || height > 4096) { setNotice('图片长宽不能超过 4096 像素'); return }
      const asset: StoredAsset = { id: uid(), name: file.name.replace(/\.[^.]+$/, ''), bytes: await file.arrayBuffer(), createdAt: Date.now(), assetType: 'texture', mimeType: file.type }
      await putAsset(asset); setAssets(await listAssets()); setNotice('材质图片已保存到本机，可在下方选择应用')
    } catch { setNotice('图片导入失败，请更换 JPG、PNG 或 WebP 图片') }
  }
  const textureAssets = assets.filter(a => a.assetType === 'texture')
  return <div className="studio">
    <header className="topbar">
      <div className="brand-lockup"><div className="brand-mark">V<span>.</span></div><div><div className="brand-name">VANDESIGN <span>2.0</span></div><div className="brand-sub">CAMPER SPACE STUDIO</div></div></div>
      <div className="project-title"><span className="live-dot" />{project.name}<ChevronDown size={14} /></div>
      <div className="top-actions">
        <button className="icon-button" title="导出方案" onClick={saveFile}><Download size={16} /><span>导出</span></button>
        <label className="icon-button upload-button" title="导入方案"><Upload size={16} /><span>导入</span><input type="file" accept="application/json,.json" onChange={e => importFile(e.target.files?.[0])} /></label>
        <button className="save-button" onClick={() => { localStorage.setItem('vandesign2.project', JSON.stringify(project)); setNotice('已保存到此设备') }}><Save size={15} />保存方案</button>
      </div>
    </header>
    <div className="workspace">
      <aside className="left-rail">
        <div className="rail-label">WORKSPACE</div>
        <button className="rail-item active"><LayoutDashboard size={18} /><span>设计工作台</span></button>
        <button className="rail-item" onClick={() => setView('plan')}><Grid2X2 size={18} /><span>平面布局</span></button>
        <div className="rail-bottom"><button className="rail-item" onClick={() => document.querySelector('.property-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}><Settings2 size={18} /><span>项目设置</span></button><button className="rail-item" onClick={() => setHelpOpen(true)}><CircleHelp size={18} /><span>使用帮助</span></button></div>
      </aside>
      <main className="main-area">
        <div className="page-heading"><div><div className="eyebrow">DESIGN PROJECT / 001</div><h1>空间设计 <span>工作台</span></h1><p>从车辆尺寸开始，构建属于你的移动生活空间。</p></div><div className="heading-meta"><span className="status-tag"><span />本地项目</span><span className="autosave">自动保存在当前设备</span></div></div>
        <section className="design-stage">
          <div className="stage-toolbar"><div className="stage-tabs"><button className={view === '3d' ? 'selected' : ''} onClick={() => setView('3d')}><Move3D size={15} />三维空间</button><button className={view === 'plan' ? 'selected' : ''} onClick={() => setView('plan')}><Grid2X2 size={15} />平面布局</button></div><div className="stage-tools"><label className="snap-control"><input type="checkbox" checked={snapEnabled} onChange={e => setSnapEnabled(e.target.checked)} />网格</label><label className="snap-control"><input type="checkbox" checked={alignEnabled} onChange={e => setAlignEnabled(e.target.checked)} />靠墙/边缘</label><select className="snap-step" value={snapStep} onChange={e => setSnapStep(Number(e.target.value))} disabled={!snapEnabled} aria-label="吸附间距"><option value={0.01}>10 mm</option><option value={0.025}>25 mm</option><option value={0.05}>50 mm</option><option value={0.1}>100 mm</option></select><span>单位 <b>mm</b></span><button title="导出平面布局图 SVG" onClick={exportPlan}><Download size={15} /></button><button title="导出侧视立面图 SVG" onClick={exportElevation}><Eye size={15} /></button><button title="重置视角" onClick={() => setView('3d')}><RotateCcw size={15} /></button><button title="视图选项"><MoreHorizontal size={17} /></button></div></div>
          <div className="canvas-wrap">
            {view === '3d' ? <Canvas shadows camera={{ position: [7.8, 6.3, 7.8], fov: 42 }} onPointerMissed={() => setSelected(null)}>
              <color attach="background" args={['#eeece6']} />
              <Vehicle project={project} modules={project.modules} selected={selected} onSelect={setSelected} assets={assets} onDragStart={start3DDrag} onDragMove={move3DDrag} onDragEnd={end3DDrag} onModelError={(name, message) => setNotice(name + " 模型加载失败：" + message)} />
              <OrbitControls enabled={!isDragging3D} makeDefault target={[0, .7, 0]} minDistance={3} maxDistance={18} maxPolarAngle={Math.PI * .49} />
            </Canvas> : <div className="plan-view"><div className="plan-caption">TOP VIEW · {mm(project.length)} × {mm(project.width)} MM</div><div ref={planShellRef} className="plan-shell" style={{ aspectRatio: project.length / project.width }}><div className="plan-floor" style={{ backgroundColor: project.floorColor || "#b69b7c" }} />{narrowestWalkway && <div className="walkway-overlay" title={`估算通道 ${mm(narrowestWalkway.width)} mm`} style={{ left: ((narrowestWalkway.x + project.length / 2) / project.length * 100) + '%', top: ((narrowestWalkway.z + project.width / 2) / project.width * 100) + '%', width: (narrowestWalkway.length / project.length * 100) + '%', height: (narrowestWalkway.width / project.width * 100) + '%', transform: `translate(-50%, -50%) rotate(${narrowestWalkway.angle}rad)` }} />}{planItems.map(m => { const itemIssues = layoutIssues.filter(issue => issue.id === m.id || issue.relatedId === m.id); const issueClasses = [itemIssues.some(issue => issue.kind === 'boundary') ? 'has-boundary-issue' : '', itemIssues.some(issue => issue.kind === 'collision') ? 'has-collision-issue' : '', itemIssues.some(issue => issue.kind === 'door-swing') ? 'has-opening-issue' : '', itemIssues.some(issue => issue.kind === 'window-block') ? 'has-window-issue' : ''].filter(Boolean).join(' '); return <button key={m.id} className={'plan-module ' + (selected === m.id ? 'on' : '') + ' ' + issueClasses} title={itemIssues.map(issue => issue.text).join('；')} style={{ left: ((m.x + project.length / 2 - m.w / 2) / project.length * 100) + '%', top: ((m.z + project.width / 2 - m.d / 2) / project.width * 100) + '%', width: (m.w / project.length * 100) + '%', height: (m.d / project.width * 100) + '%', transform: `rotate(${m.rotation}rad)` }} onPointerDown={e => { e.preventDefault(); e.stopPropagation(); const rect = planShellRef.current?.getBoundingClientRect(); if (!rect) return; const pointerX = ((e.clientX - rect.left) / rect.width - .5) * project.length; const pointerZ = ((e.clientY - rect.top) / rect.height - .5) * project.width; draggingPlanItem.current = { id: m.id, offsetX: m.x - pointerX, offsetZ: m.z - pointerZ }; setSelected(m.id); e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={e => { if (draggingPlanItem.current?.id !== m.id || !planShellRef.current) return; const rect = planShellRef.current.getBoundingClientRect(); const rawX = ((e.clientX - rect.left) / rect.width - .5) * project.length + draggingPlanItem.current.offsetX; const rawZ = ((e.clientY - rect.top) / rect.height - .5) * project.width + draggingPlanItem.current.offsetZ; setProject(p => { const pos = snapPosition(m.id, rawX, rawZ, p.modules); return { ...p, modules: p.modules.map(item => item.id === m.id ? { ...item, ...pos } : item) } }) }} onPointerUp={() => { if (draggingPlanItem.current?.id === m.id) draggingPlanItem.current = null }} onPointerCancel={() => { if (draggingPlanItem.current?.id === m.id) draggingPlanItem.current = null }}>{m.name}</button> })}</div><div className="plan-issue-legend"><span className="legend-boundary" />红色：越界 <span className="legend-collision" />橙色：平面重叠 <span className="legend-opening" />紫色：门扇/侧窗空间 <span className="legend-walkway" />蓝绿色：估算通道</div><p>按住家具可直接拖动位置；点击选中后也可在右侧输入精确坐标。</p></div>}
            <div className="stage-caption"><span className="view-dot" />{view === '3d' ? '透视预览' : '正交平面'} <span className="caption-sep">/</span> {mm(project.length)} × {mm(project.width)} mm</div>
          </div>
          <div className="stage-footer"><span><Eye size={14} /> {view === '3d' ? '拖动旋转 · 滚轮缩放 · 点击选择组件' : '俯视布局 · 点击组件进行编辑'}</span><span>{project.modules.length} 个设计组件</span></div>
          {project.modules.length > 0 && <div className={'layout-check ' + (layoutIssues.length ? 'has-issues' : 'is-clear')}>
            <div className="layout-check-title">{layoutIssues.length ? '布局检查：发现 ' + layoutIssues.length + ' 项需要处理' : '布局检查：当前没有发现越界或平面重叠'}</div>
            {layoutIssues.slice(0,5).map((issue,i)=><button key={issue.kind+issue.id+i} onClick={()=>setSelected(issue.id)}>{issue.kind==='boundary'?'平面越界':issue.kind==='height-boundary'?'高度越界':issue.kind==='door-swing'?'门扇空间':issue.kind==='window-block'?'侧窗遮挡':issue.kind==='volume-collision'?'三维碰撞':'平面重叠'} · {issue.text}</button>)}
            {layoutIssues.length>5 && <small>另有 {layoutIssues.length-5} 项未显示</small>}
            <small>检查包含平面占地、家具高度范围、三维体积重叠、假设侧门开启区和侧窗遮挡估算；通用模型仍需按实车尺寸复核。通道宽度不替代人体动线模拟。</small>
          </div>}
        </section>
        <div className="bottom-note"><Lightbulb size={16} /><span>设计提示：先确定车厢净尺寸，再依次规划睡眠、厨房、收纳与卫浴区域。</span></div>
        <div className={'layout-check ' + (narrowestWalkway && narrowestWalkway.width*1000 < Math.max(0,Number(walkwayThreshold)) ? 'has-issues' : 'is-clear')}><div className="layout-check-title">通行宽度检查</div>{narrowestWalkway ? <><div>当前可识别的最窄平行家具间隙：<b>{mm(narrowestWalkway.width)} mm</b></div><small>{narrowestWalkway.a} ↔ {narrowestWalkway.b}</small></> : <small>当前家具排列尚未形成可测量的平行通道间隙。</small>}<label className="walkway-threshold">参考提醒阈值 <input type="number" min="0" max="2000" step="10" value={walkwayThreshold} onChange={e => setWalkwayThreshold(e.target.value)} /> mm</label><small>阈值为可调整的设计参考值，不代表法规或通用人体工学标准。</small></div>
      </main>
      <aside className="inspector">
        <div className="inspector-head"><div><div className="eyebrow">PROPERTY PANEL</div><h2>设计属性</h2></div><button className="small-icon"><MoreHorizontal size={18} /></button></div>
        <details className="property-section property-disclosure"><summary className="section-title"><span>01</span>车辆基础尺寸</summary><div className="property-disclosure-body"><label className="field-label">项目名称</label><input className="text-field" value={project.name} onChange={e => update({ name: e.target.value })} /><div className="dimension-grid">
          {[['车厢长度','length'],['车厢宽度','width'],['内部高度','height'],['墙体厚度','wall']].map(([label,key]) => <label key={key} className="dimension-field"><span>{label}</span><div><input type="number" step="0.01" value={mm(project[key as keyof Project] as number)} onChange={e => update({ [key]: Math.max(.1, Number(e.target.value) / 1000) })} /><small>mm</small></div></label>)}
        </div><div className="dimension-footnote">尺寸变更会同步更新三维车厢外壳。</div>
          <div className="vehicle-profile-controls">
            <label className="field-label">车辆结构模板</label>
            <select className="text-field" value={project.vehicleType || 'van'} onChange={e => { const type = e.target.value as VehicleType; const p = vehicleTemplates[type]; update({ vehicleType: type, length: p.length, width: p.width, height: p.height, wheelbase: p.wheelbase, frontOverhang: p.frontOverhang, rearOverhang: p.rearOverhang, dataConfidence: 'generic' }) }}>
              {Object.entries(vehicleTemplates).map(([key, p]) => <option key={key} value={key}>{p.label}</option>)}
            </select>
            <div className="dimension-grid three">
              {([['轴距','wheelbase'],['前悬参考','frontOverhang'],['后悬参考','rearOverhang']] as const).map(([label,key]) => <label key={key} className="dimension-field"><span>{label}</span><div><input type="number" step="10" value={mm(project[key] ?? 0)} onChange={e => update({ [key]: Math.max(.1, Number(e.target.value) / 1000) })} /><small>mm</small></div></label>)}
            </div>
            <label className="field-label confidence-label">尺寸数据依据</label>
            <select className="text-field" value={project.dataConfidence || 'generic'} onChange={e => update({ dataConfidence: e.target.value as Project['dataConfidence'] })}>
              <option value="generic">通用参考模板（非原厂数据）</option>
              <option value="measured">用户实测数据</option>
              <option value="manufacturer">已核对原厂资料</option>
            </select>
            <div className="dimension-footnote">模板数值仅用于起步布局；未核对厂家资料前，不代表任何具体车型的真实尺寸。</div>
          </div>
          </div></details>
        <details className="property-section property-disclosure"><summary className="section-title"><span>02</span>车门与车窗</summary><div className="property-disclosure-body"><div className="vehicle-profile-controls">
            <label className="toggle-field"><input type="checkbox" checked={project.doorSwingEnabled !== false} onChange={e => update({ doorSwingEnabled: e.target.checked })} />检查侧门向内开启扫掠区（假设铰链门）</label>
            <label className="toggle-field"><input type="checkbox" checked={project.showSideWindows !== false} onChange={e => update({ showSideWindows: e.target.checked })} />显示侧窗</label>
            <div className="dimension-grid">
              {([['侧门中心 X','sideDoorX'],['侧门宽度','sideDoorWidth'],['侧门高度','sideDoorHeight'],['车窗中心 X','windowX'],['车窗宽度','windowWidth'],['车窗高度','windowHeight']] as const).map(([label,key]) => <label key={key} className="dimension-field"><span>{label}</span><div><input type="number" step="10" value={mm(project[key] ?? 0)} onChange={e => update({ [key]: Number(e.target.value) / 1000 })} /><small>mm</small></div></label>)}
            </div>
            <div className="dimension-footnote">X 轴以车厢中心为 0；正数向车头，负数向车尾。两侧暂时镜像显示。</div>
          </div></div></details>
        <details className="property-section property-disclosure"><summary className="section-title"><span>03</span>材质与配色</summary><div className="property-disclosure-body"><label className="texture-upload-button">导入自己的材质图片（JPG / PNG / WebP）<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { uploadTexture(e.target.files?.[0]); e.currentTarget.value = "" }} /></label><div className="texture-library-note">最多 10 MB，图片边长不超过 4096 px。仅导入你有权使用的图片；素材保存在本机。</div><div className="finish-controls"><label><span>车厢地板颜色</span><input type="color" value={project.floorColor || "#b69b7c"} onChange={e => update({ floorColor: e.target.value })} /></label><label><span>墙面颜色</span><input type="color" value={project.wallColor || "#e9e7df"} onChange={e => update({ wallColor: e.target.value })} /></label><label><span>顶面颜色</span><input type="color" value={project.ceilingColor || "#d8d4ca"} onChange={e => update({ ceilingColor: e.target.value })} /></label><label><span>地板纹理</span><select value={project.floorFinish || "plain"} onChange={e => update({ floorFinish: e.target.value })}><option value="plain">纯色</option><option value="wood">木纹地板</option><option value="stone">石纹瓷砖</option><option value="vinyl">细纹地胶</option><option value="carpet">地毯</option></select></label><label><span>墙面纹理</span><select value={project.wallFinish || "plain"} onChange={e => update({ wallFinish: e.target.value })}><option value="plain">纯色</option><option value="wood">木饰面</option><option value="stone">石纹饰面</option><option value="vinyl">细纹饰面</option></select></label><label><span>顶面纹理</span><select value={project.ceilingFinish || "plain"} onChange={e => update({ ceilingFinish: e.target.value })}><option value="plain">纯色</option><option value="wood">木纹顶板</option><option value="vinyl">细纹顶板</option></select></label></div><div className="custom-texture-selects">{([["地板自定义贴图","floorTextureId"],["墙面自定义贴图","wallTextureId"],["顶面自定义贴图","ceilingTextureId"]] as const).map(([label,key]) => <label key={key}><span>{label}</span><select value={project[key] || ""} onChange={e => update({ [key]: e.target.value || undefined })}><option value="">使用内置纹理 / 纯色</option>{textureAssets.map(asset => <option key={asset.id} value={asset.id}>{asset.name}</option>)}</select></label>)}</div><div className="texture-library-list">{textureAssets.length ? textureAssets.map(asset => <div className="texture-library-item" key={asset.id}><span>{asset.name}</span><small>{(asset.bytes.byteLength / 1024).toFixed(0)} KB</small></div>) : <small>还没有导入自定义材质图片。</small>}</div><div className="dimension-footnote">内置纹理为程序生成的示意贴图；自定义图片会应用到 3D 表面。图片资源会随方案 JSON 一起备份和恢复。</div></div></details>
        <details className="property-section property-disclosure"><summary className="section-title"><span>04</span>当前选中组件</summary><div className="property-disclosure-body">{active ? <><div className="selected-name"><div className="selected-swatch" style={{ background: catalog.find(c => c.kind === active.kind)?.color || '#a9aaa2' }} /><div><b>{active.name}</b><small>{active.kind.toUpperCase()} · 自定义组件</small></div></div>{active.kind === 'imported' && (() => { const asset = assets.find(a => a.id === active.assetId); const meta = asset?.metadata || {}; if (!asset) return <div className="asset-meta-note">找不到该模型文件，请重新导入 GLB。</div>; return <div className="asset-metadata"><div className="asset-metadata-title">商品与授权资料</div><label>模型名称<input value={asset.name} onChange={e => { const value = e.target.value; const next = { ...asset, name: value }; setAssets(current => current.map(a => a.id === asset.id ? next : a)); editActive({ name: value }); putAsset(next).then(() => setNotice('模型名称已保存')).catch(() => setNotice('模型名称保存失败')) }} /></label><label>家具品类<select value={meta.category || 'other'} onChange={e => updateAssetMetadata(asset.id, { category: e.target.value as AssetMetadata['category'] })}><option value="bed">床 / 床架</option><option value="sofa">沙发 / 卡座</option><option value="cabinet">吊柜 / 储物柜</option><option value="kitchen">厨房台面 / 橱柜</option><option value="table">桌 / 升降桌</option><option value="fridge">冰箱</option><option value="sink">水槽</option><option value="cooktop">电磁炉 / 燃气灶</option><option value="hood">抽油烟机</option><option value="microwave">微波炉</option><option value="bath">卫浴</option><option value="other">其他</option></select></label><label>品牌<input value={meta.brand || ''} placeholder="品牌名称" onChange={e => updateAssetMetadata(asset.id, { brand: e.target.value })} /></label><label>型号<input value={meta.model || ''} placeholder="商品型号 / SKU" onChange={e => updateAssetMetadata(asset.id, { model: e.target.value })} /></label><div className="asset-meta-dimensions"><label>真实宽度（mm）<input type="number" min="0" value={meta.realWidthMm ?? ''} placeholder="—" onChange={e => updateAssetMetadata(asset.id, { realWidthMm: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)) })} /></label><label>真实深度（mm）<input type="number" min="0" value={meta.realDepthMm ?? ''} placeholder="—" onChange={e => updateAssetMetadata(asset.id, { realDepthMm: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)) })} /></label><label>真实高度（mm）<input type="number" min="0" value={meta.realHeightMm ?? ''} placeholder="—" onChange={e => updateAssetMetadata(asset.id, { realHeightMm: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)) })} /></label></div><label>商品页面 / 来源链接<input value={meta.productUrl || ''} placeholder="商品官网或模型来源网址" onChange={e => updateAssetMetadata(asset.id, { productUrl: e.target.value })} /></label><label>授权 / 来源说明<input value={meta.licenseSource || ''} placeholder="许可名称或来源说明" onChange={e => updateAssetMetadata(asset.id, { licenseSource: e.target.value })} /></label><div className="asset-axis-calibration"><div className="asset-metadata-title">模型方向校准（度）</div><div className="asset-meta-dimensions">{([['绕 X 轴','modelRotationX'],['绕 Y 轴','modelRotationY'],['绕 Z 轴','modelRotationZ']] as const).map(([label,key]) => <label key={key}>{label}<input type="number" step="90" value={meta[key] ?? 0} onChange={e => updateAssetMetadata(asset.id, { [key]: Number(e.target.value) || 0 })} /></label>)}</div><div className="asset-meta-note">仅校正导入模型自身的朝向，不改变家具在车厢中的摆放旋转。可按需要输入 90、180、270 度。</div></div><label>备注<textarea value={meta.notes || ''} placeholder="材质、安装方式、适配说明等" onChange={e => updateAssetMetadata(asset.id, { notes: e.target.value })} /></label><div className="asset-meta-note">资料由你自行填写和核实；软件不会自动验证商品参数或模型授权。</div></div> })()}{active.kind !== "imported" && <label className="finish-item-color"><span>家具表面颜色</span><input type="color" value={active.color || catalog.find(c => c.kind === active.kind)?.color || "#a9aaa2"} onChange={e => editActive({ color: e.target.value })} /></label>}
        <div className="dimension-grid three">
          {([['长度','w'],['宽度','d'],['高度','h']] as const).map(([label,key]) => <label key={key} className="dimension-field"><span>{label}</span><div><input type="number" value={mm(active[key])} onChange={e => editActive({ [key]: Math.max(.05, Number(e.target.value) / 1000) })} /><small>mm</small></div></label>)}
        </div><div className="dimension-grid three"><label className="dimension-field"><span>离地高度</span><div><input type="number" min="0" value={mm(active.elevation ?? 0)} onChange={e => editActive({ elevation: Math.max(0, Number(e.target.value) / 1000) })} /><small>mm</small></div></label><label className="dimension-field"><span>顶部高度</span><div><input type="number" value={mm((active.elevation ?? 0) + active.h)} readOnly /><small>mm</small></div></label></div><label className="elevation-preset"><span>安装高度预设</span><select value={elevationPresets.find(p => Number(p.value) === mm(active.elevation ?? 0))?.value ?? 'custom'} onChange={e => { if (e.target.value !== 'custom') editActive({ elevation: Number(e.target.value) / 1000 }) }}><option value="custom">自定义高度（手动输入）</option>{elevationPresets.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}</select></label><div className="dimension-footnote">预设会直接设置离地高度；也可在上方手动输入任意毫米数。顶部高度与三维位置会同步更新，请根据实际安装结构核对。</div><div className="dimension-grid"><label className="dimension-field"><span>X 位置</span><div><input type="number" value={mm(active.x)} onChange={e => editActive({ x: Number(e.target.value) / 1000 })} /><small>mm</small></div></label><label className="dimension-field"><span>Z 位置</span><div><input type="number" value={mm(active.z)} onChange={e => editActive({ z: Number(e.target.value) / 1000 })} /><small>mm</small></div></label></div><div className="clearance-panel"><div className="clearance-heading">空间间距测量 <small>单位 mm · 俯视包围盒估算</small></div><div className="clearance-grid">{([['车尾侧墙',activeMeasurements?.rear],['车头侧墙',activeMeasurements?.front],['左侧墙',activeMeasurements?.left],['右侧墙',activeMeasurements?.right]] as const).map(([label,value])=><div className="clearance-cell" key={label}><span>{label}</span><b className={value !== undefined && value < 0 ? 'clearance-negative' : ''}>{value === undefined ? '—' : mm(value)}</b></div>)}</div><div className="nearest-clearance">{activeMeasurements?.nearest ? <>最近家具：<b>{activeMeasurements.nearest.name}</b><strong>{mm(activeMeasurements.nearest.distance)} mm</strong></> : '尚无其他家具可测量间距'}</div>{activeMeasurements?.nearest && <div className="gap-adjust"><label><span>目标间距</span><div><input type="number" min="0" max="5000" step="10" value={targetGap} onChange={e => setTargetGap(e.target.value)} /><small>mm</small></div></label><button onClick={applyTargetGap}>应用间距</button><small>沿当前最近家具方向移动；若会导致越界则不执行。</small></div>}{activeIssues.length > 0 && <div className="selected-warnings">{activeIssues.map((issue,i)=><div key={issue.kind+i}>{issue.kind === 'boundary' ? '平面越界' : issue.kind === 'height-boundary' ? '高度越界' : issue.kind === 'door-swing' ? '门扇提醒' : issue.kind === 'window-block' ? '侧窗提醒' : issue.kind === 'volume-collision' ? '三维碰撞' : '平面重叠'}：{issue.text}</div>)}</div>}</div><div className="component-actions"><button onClick={() => editActive({ rotation: active.rotation + Math.PI / 2 })}><RotateCcw size={14} />旋转 90°</button><button className="delete-action" onClick={remove}><Trash2 size={14} />删除组件</button></div></> : <div className="no-selection"><Move3D size={20} /><span>在三维视图中选择一个组件<br />或从左侧目录添加组件</span></div>}</div></details>
        <section className="catalog-section"><button className="open-full-library" onClick={() => setFurnitureLibraryOpen(true)}><Box size={15}/>打开完整家具库 <span>分类浏览 · 搜索 · 真实模型</span></button><button className="catalog-heading" onClick={() => setCatalogOpen(!catalogOpen)}><span><span className="section-number">03</span>家具与设备库</span><ChevronDown size={16} className={catalogOpen ? '' : 'collapsed'} /></button>{catalogOpen && <><label className="model-import-button"><Upload size={14} />导入真实 3D 商品模型（GLB）<input type="file" accept=".glb,model/gltf-binary" onChange={e => { uploadModel(e.target.files?.[0]); e.currentTarget.value = '' }} /></label><div className="catalog-help">真实商品模型由你导入并核对来源；可按品类、品牌和型号整理。内置组件仍是尺寸占位，不代表真实商品。</div><div className="remote-catalog"><div className="remote-catalog-title">免费模型精选库 <small>CC0 · 下载后保存在本机</small></div>{remoteCatalog.filter(entry => (assetCategory === 'all' || entry.category === assetCategory) && [entry.name,entry.description].some(v => v.toLowerCase().includes(assetSearch.trim().toLowerCase()))).map(entry => { const exists = assets.some(a => a.metadata?.productUrl === entry.sourceUrl); return <div className="remote-catalog-card" key={entry.id}><div className="remote-catalog-copy"><b>{entry.name}</b><small>{entry.description}</small><small>{entry.suitability === 'rv-dedicated' ? '房车专用' : entry.suitability === 'portable-camping' ? '便携露营设备' : '通用参考'} · {entry.mounting === 'fixed-installation' ? '固定安装' : entry.mounting === 'portable' ? '便携式' : '安装方式待核实'}</small><small>{(entry.triangles?.toLocaleString() ?? '—')} triangles · {entry.fileSize} · CC0</small></div><button disabled={remoteImporting !== null || exists} onClick={() => downloadRemoteAsset(entry)}>{exists ? '已入库' : remoteImporting === entry.id ? '下载中…' : '下载并加入'}</button></div> })}</div><div className="catalog-filter"><input value={assetSearch} onChange={e => setAssetSearch(e.target.value)} placeholder="搜索名称、品牌或型号" /><select value={assetCategory} onChange={e => setAssetCategory(e.target.value)}><option value="all">全部品类</option><option value="bed">床 / 床架</option><option value="sofa">沙发 / 卡座</option><option value="cabinet">吊柜 / 储物柜</option><option value="kitchen">厨房台面 / 橱柜</option><option value="table">桌 / 升降桌</option><option value="fridge">冰箱</option><option value="sink">水槽</option><option value="cooktop">炉具</option><option value="hood">抽油烟机</option><option value="microwave">微波炉</option><option value="bath">卫浴</option><option value="other">其他</option></select></div><div className="catalog-list">{assets.filter(a => a.assetType !== 'texture' && (assetCategory === 'all' || (a.metadata?.category || 'other') === assetCategory) && [a.name,a.metadata?.brand,a.metadata?.model].some(v => (v || '').toLowerCase().includes(assetSearch.trim().toLowerCase()))).map(a => <button className="catalog-card" key={a.id} onClick={() => addImported(a)}><span className="catalog-icon"><Box size={17} /></span><span className="catalog-copy"><b>{a.name}</b><small>{[a.metadata?.brand,a.metadata?.model].filter(Boolean).join(' · ') || '品牌 / 型号待补充'} · GLB</small>{a.metadata?.suitability && <small>{a.metadata.suitability === 'rv-dedicated' ? '房车专用' : a.metadata.suitability === 'portable-camping' ? '便携露营设备' : '通用参考'} · {a.metadata.mounting === 'fixed-installation' ? '固定安装' : a.metadata.mounting === 'portable' ? '便携式' : '安装方式待核实'}</small>}</span><Plus size={16} className="catalog-plus" /></button>)}{catalog.map(c => { const Icon = c.icon; return <button className="catalog-card" key={c.kind} onClick={() => add(c.kind)}><span className="catalog-icon"><Icon size={17} /></span><span className="catalog-copy"><b>{c.name}</b><small>{c.detail} · 尺寸占位</small></span><Plus size={16} className="catalog-plus" /></button> })}</div></>}</section>
        <div className="inspector-status"><span className="status-led" />{notice}</div>
      </aside>
    </div>
    <footer className="app-footer"><span>VANDESIGN 2.0 <i>·</i> EARLY ACCESS</span><span>设计数据保存在你的设备中</span><span>BUILD 0.1.0</span></footer>
    {furnitureLibraryOpen && <FurnitureLibrary assets={assets} onAddAsset={addImported} onUpload={uploadModel} onClose={() => setFurnitureLibraryOpen(false)} remoteCatalog={remoteCatalog} onDownloadRemote={downloadRemoteAsset} remoteImporting={remoteImporting} />}
    {helpOpen && <div className="help-overlay" role="presentation" onClick={() => setHelpOpen(false)}>
      <section className="help-dialog" role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={e => e.stopPropagation()}>
        <header className="help-dialog-head"><div><div className="eyebrow">VANDESIGN 2.0 · QUICK GUIDE</div><h2 id="help-title">设计工作台使用说明</h2></div><button className="small-icon" aria-label="关闭帮助" onClick={() => setHelpOpen(false)}><X size={20} /></button></header>
        <div className="help-dialog-body">
          <section><h3>01 · 车辆与尺寸</h3><p>先选择厢式货车、箱式货车、巴士或拖挂式房车模板，再把车厢长、宽、高、墙厚改成实际测量值。模板是通用起步尺寸，不代表任何品牌的原厂数据。</p></section>
          <section><h3>02 · 2D / 3D 编辑</h3><p>三维视图可拖动旋转视角、滚轮缩放，点击家具选中并拖动位置；平面布局可直接拖动家具。尺寸输入单位为毫米，网格吸附和靠墙/边缘吸附可在视图工具栏开关。</p></section>
          <section><h3>03 · 家具与真实模型</h3><p>内置家具仅为尺寸占位，不是实物商品模型。可导入有权使用的 GLB 商品模型，并填写品牌、型号、实测尺寸、来源和许可。房车专用设备应优先，便携露营设备不会被标成固定式车内家具。</p></section>
          <section><h3>04 · 材质与备份</h3><p>地板、墙面、顶面可分别设置颜色、内置示意纹理或导入自己的贴图。项目会自动保存在当前浏览器；建议定期点击“导出”，JSON 备份包含项目布局和本机模型资源。更换设备或浏览器时请用“导入”恢复。</p></section>
          <section><h3>05 · 检查与图纸</h3><p>越界、家具重叠、门扇和窗户提示属于当前几何模型下的辅助估算。可导出 SVG 平面布局图并在矢量软件中继续编辑；它是概念布局图，不是包含结构节点、公差和连接件的正式施工图。</p></section>
          <div className="help-callout">重要：当前车辆模板与部分空间检查为通用参考。正式施工前，请以实际车辆测量、厂家资料和专业施工图复核。</div>
        </div>
        <div className="help-dialog-actions"><button onClick={() => setHelpOpen(false)}>我知道了</button></div>
      </section>
    </div>}
    
  </div>
}
export default App
