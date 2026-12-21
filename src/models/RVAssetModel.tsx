import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'

type Kind = 'bed' | 'sofa' | 'kitchen' | 'cabinet' | 'table' | 'fridge' | 'bath'
type Props = { kind: Kind; width: number; depth: number; height: number; active?: boolean; color?: string }

function SoftPart({ size, position, color, radius = 0.025, roughness = 0.68, metalness = 0 }: {
  size: [number, number, number]; position: [number, number, number]; color: THREE.ColorRepresentation;
  radius?: number; roughness?: number; metalness?: number
}) {
  const r = Math.min(radius, size[0] * 0.22, size[1] * 0.22, size[2] * 0.22)
  return <RoundedBox args={size} radius={Math.max(0.002, r)} smoothness={3} position={position} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
  </RoundedBox>
}
function Pull({ x, y, z, horizontal = false }: { x: number; y: number; z: number; horizontal?: boolean }) {
  return <mesh position={[x, y, z]} rotation={[0, 0, horizontal ? Math.PI / 2 : 0]} castShadow>
    <cylinderGeometry args={[0.009, 0.009, horizontal ? 0.085 : 0.07, 12]} />
    <meshStandardMaterial color="#a9aaa5" metalness={0.82} roughness={0.24} />
  </mesh>
}
function Cabinet({ w, d, h, color }: { w: number; d: number; h: number; color: string }) {
  const faceZ = d / 2 + 0.006
  const doorW = (w - 0.035) / 2
  return <>
    <SoftPart size={[w, h, d]} position={[0, h / 2, 0]} color={color} radius={0.035} />
    <SoftPart size={[w - 0.035, 0.035, d - 0.035]} position={[0, h - 0.02, 0]} color="#d7d0c3" radius={0.012} />
    {[-1, 1].map(side => <group key={side}>
      <SoftPart size={[doorW, h - 0.075, 0.022]} position={[side * (doorW / 2 + 0.004), h / 2, faceZ]} color={new THREE.Color(color).multiplyScalar(side < 0 ? 0.91 : 1.04)} radius={0.018} />
      <Pull x={side * (doorW / 2 - 0.025)} y={h / 2} z={faceZ + 0.016} />
    </group>)}
    <SoftPart size={[w + 0.012, 0.018, d + 0.012]} position={[0, 0.025, 0]} color="#554a3d" radius={0.006} />
  </>
}
function Bed({ w, d, h }: { w: number; d: number; h: number }) {
  const mattress = Math.min(0.16, h * 0.34)
  return <>
    <SoftPart size={[w * 0.96, h - mattress * 0.45, d * 0.94]} position={[0, (h - mattress * 0.45) / 2, 0]} color="#80664f" radius={0.035} />
    <SoftPart size={[w * 0.99, mattress, d * 0.98]} position={[0, h - mattress / 2 + 0.015, 0]} color="#e9e5dc" radius={0.065} roughness={0.92} />
    <SoftPart size={[w * 0.46, mattress * 0.72, d * 0.2]} position={[-w * 0.245, h + 0.045, -d * 0.34]} color="#f7f4ec" radius={0.055} roughness={0.95} />
    <SoftPart size={[w * 0.46, mattress * 0.72, d * 0.2]} position={[w * 0.245, h + 0.045, -d * 0.34]} color="#f7f4ec" radius={0.055} roughness={0.95} />
    <SoftPart size={[w * 0.98, 0.035, 0.045]} position={[0, h - mattress * 0.3, d * 0.46]} color="#b49a79" radius={0.012} />
  </>
}
function Sofa({ w, d, h }: { w: number; d: number; h: number }) {
  const arm = Math.min(0.13, w * 0.13), seatY = h * 0.32
  return <>
    <SoftPart size={[w * 0.94, h * 0.34, d * 0.9]} position={[0, h * 0.17, 0]} color="#5e6d65" radius={0.045} />
    <SoftPart size={[w - arm * 2, h * 0.17, d * 0.73]} position={[0, seatY + h * 0.085, d * 0.035]} color="#9aa69a" radius={0.055} />
    <SoftPart size={[w - arm * 2, h * 0.56, 0.16]} position={[0, h * 0.65, -d * 0.39]} color="#657b70" radius={0.055} />
    {[-1, 1].map(side => <SoftPart key={side} size={[arm, h * 0.66, d * 0.88]} position={[side * (w / 2 - arm / 2), h * 0.42, 0]} color="#52675e" radius={0.05} />)}
    <SoftPart size={[w * 0.38, h * 0.28, 0.11]} position={[-w * 0.22, h * 0.72, -d * 0.27]} color="#c4b8a4" radius={0.045} />
    <SoftPart size={[w * 0.38, h * 0.28, 0.11]} position={[w * 0.22, h * 0.72, -d * 0.27]} color="#c4b8a4" radius={0.045} />
  </>
}
function Kitchen({ w, d, h }: { w: number; d: number; h: number }) {
  const counter = Math.min(0.065, h * 0.09), front = d / 2 + 0.012
  return <>
    <Cabinet w={w} d={d * 0.9} h={h - counter} color="#9b8063" />
    <SoftPart size={[w * 1.035, counter, d * 1.02]} position={[0, h - counter / 2, 0]} color="#d8d4ca" radius={0.025} roughness={0.32} />
    <SoftPart size={[w * 0.36, 0.018, d * 0.48]} position={[-w * 0.23, h + 0.012, 0]} color="#8d9697" radius={0.025} metalness={0.55} roughness={0.25} />
    <SoftPart size={[w * 0.29, 0.018, d * 0.39]} position={[-w * 0.23, h + 0.023, 0]} color="#4e5657" radius={0.025} roughness={0.25} />
    <mesh position={[w * 0.22, h + 0.014, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[Math.min(w, d) * 0.105, 0.009, 10, 32]} />
      <meshStandardMaterial color="#262c2d" metalness={0.65} roughness={0.24} />
    </mesh>
    <mesh position={[w * 0.22, h + 0.055, -d * 0.16]} castShadow>
      <cylinderGeometry args={[0.009, 0.009, 0.09, 12]} />
      <meshStandardMaterial color="#aeb4b2" metalness={0.85} roughness={0.2} />
    </mesh>
    <mesh position={[w * 0.22, h + 0.095, -d * 0.12]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.045, 0.009, 8, 20, Math.PI]} />
      <meshStandardMaterial color="#aeb4b2" metalness={0.85} roughness={0.2} />
    </mesh>
    <Pull x={0} y={h * 0.52} z={front} horizontal />
    <Pull x={w * 0.27} y={h * 0.52} z={front} horizontal />
  </>
}
function Table({ w, d, h }: { w: number; d: number; h: number }) {
  return <>
    <SoftPart size={[w, 0.055, d]} position={[0, h - 0.0275, 0]} color="#b48f68" radius={0.035} roughness={0.38} />
    <SoftPart size={[0.12, h - 0.07, 0.12]} position={[0, (h - 0.07) / 2, 0]} color="#6d6256" radius={0.025} />
    <SoftPart size={[w * 0.58, 0.055, d * 0.58]} position={[0, 0.035, 0]} color="#6d6256" radius={0.02} />
  </>
}
function Fridge({ w, d, h }: { w: number; d: number; h: number }) {
  return <>
    <SoftPart size={[w, h, d]} position={[0, h / 2, 0]} color="#c9cbc8" radius={0.045} roughness={0.32} metalness={0.18} />
    <SoftPart size={[w * 0.91, h * 0.56, 0.018]} position={[0, h * 0.69, d / 2 + 0.012]} color="#e3e5e2" radius={0.025} roughness={0.26} metalness={0.12} />
    <SoftPart size={[w * 0.91, h * 0.29, 0.018]} position={[0, h * 0.25, d / 2 + 0.012]} color="#d9dcda" radius={0.025} roughness={0.26} metalness={0.12} />
    <Pull x={w * 0.34} y={h * 0.69} z={d / 2 + 0.03} />
    <Pull x={w * 0.34} y={h * 0.25} z={d / 2 + 0.03} />
    <SoftPart size={[w * 0.88, 0.018, d * 0.82]} position={[0, 0.025, 0]} color="#777b78" radius={0.008} />
  </>
}
function Bath({ w, d, h }: { w: number; d: number; h: number }) {
  return <>
    <SoftPart size={[w, 0.07, d]} position={[0, 0.035, 0]} color="#e2e1da" radius={0.035} />
    <SoftPart size={[w * 0.88, 0.018, d * 0.88]} position={[0, 0.077, 0]} color="#bfc8c6" radius={0.025} roughness={0.25} />
    <SoftPart size={[w * 0.84, h * 0.78, 0.035]} position={[0, h * 0.61, -d / 2 + 0.02]} color="#a9c3c5" radius={0.012} roughness={0.2} metalness={0.08} />
    <SoftPart size={[0.035, h * 0.78, d * 0.82]} position={[-w / 2 + 0.02, h * 0.61, 0]} color="#a9c3c5" radius={0.012} roughness={0.2} metalness={0.08} />
    <mesh position={[w * 0.18, 0.23, d * 0.19]} castShadow>
      <cylinderGeometry args={[0.13, 0.15, 0.3, 24]} />
      <meshStandardMaterial color="#f0eee7" roughness={0.28} />
    </mesh>
    <SoftPart size={[0.32, 0.075, 0.38]} position={[w * 0.18, 0.39, d * 0.19]} color="#f6f4ed" radius={0.06} roughness={0.25} />
    <mesh position={[w * 0.18, 0.433, d * 0.19]}>
      <cylinderGeometry args={[0.07, 0.07, 0.012, 24]} />
      <meshStandardMaterial color="#bfc5c2" metalness={0.7} roughness={0.2} />
    </mesh>
  </>
}

export default function RVAssetModel({ kind, width, depth, height, active = false, color }: Props) {
  const w = Math.max(0.12, width), d = Math.max(0.12, depth), h = Math.max(0.12, height)
  const tint = active ? '#d5a66d' : (color || '#9b8063')
  return <group>
    {kind === 'bed' && <Bed w={w} d={d} h={h} />}
    {kind === 'sofa' && <Sofa w={w} d={d} h={h} />}
    {kind === 'kitchen' && <Kitchen w={w} d={d} h={h} />}
    {kind === 'cabinet' && <Cabinet w={w} d={d} h={h} color={tint} />}
    {kind === 'table' && <Table w={w} d={d} h={h} />}
    {kind === 'fridge' && <Fridge w={w} d={d} h={h} />}
    {kind === 'bath' && <Bath w={w} d={d} h={h} />}
  </group>
}
