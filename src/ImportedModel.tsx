import { useEffect, useRef, useState } from 'react'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as THREE from 'three'

type Props = {
  id: string
  bytes: ArrayBuffer
  x: number
  z: number
  w: number
  d: number
  h: number
  elevation: number
  rotation: number
  modelRotation?: [number, number, number]
  active: boolean
  onSelect: () => void
  onDragStart: (id: string, x: number, z: number) => void
  onDragMove: (id: string, x: number, z: number) => void
  onDragEnd: (id: string) => void
  onLoadError?: (message: string) => void
}

export default function ImportedModel({
  id, bytes, x, z, w, d, h, elevation, rotation, modelRotation = [0, 0, 0], active,
  onSelect, onDragStart, onDragMove, onDragEnd, onLoadError
}: Props) {
  const [model, setModel] = useState<THREE.Group | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const errorHandler = useRef(onLoadError)
  errorHandler.current = onLoadError

  useEffect(() => {
    let alive = true
    setModel(null)
    setLoadError(null)
    new GLTFLoader().parse(bytes.slice(0), '', gltf => {
      if (!alive) return

      const clone = gltf.scene.clone(true)
      clone.rotation.set(modelRotation[0], modelRotation[1], modelRotation[2])
      clone.updateMatrixWorld(true)
      clone.updateMatrixWorld(true)
      const bounds = new THREE.Box3().setFromObject(clone)
      const size = new THREE.Vector3()
      const center = new THREE.Vector3()
      bounds.getSize(size)
      bounds.getCenter(center)
      if (bounds.isEmpty() || ![size.x, size.y, size.z].every(Number.isFinite) || Math.max(size.x, size.y, size.z) < 0.00001) {
        const message = '模型没有可显示的有效几何体'
        setLoadError(message)
        errorHandler.current?.(message)
        return
      }

      const safe = (value: number) => Math.max(value, 0.0001)
      // Keep the source model's proportions. Independent X/Y/Z scaling can
      // visibly stretch real products when the target layout box has a
      // different aspect ratio.
      const scale = Math.min(
        safe(w) / safe(size.x),
        safe(h) / safe(size.y),
        safe(d) / safe(size.z)
      )
      clone.scale.setScalar(scale)
      // Center the model horizontally and place its lowest point on the
      // furniture module's floor instead of leaving it floating mid-box.
      clone.position.set(
        -center.x * scale,
        -h / 2 - bounds.min.y * scale,
        -center.z * scale
      )

      const wrapper = new THREE.Group()
      wrapper.add(clone)
      if (alive) setModel(wrapper)
    }, error => {
      if (!alive) return
      const message = error instanceof Error ? error.message : 'GLB 解析失败，请检查模型文件'
      setLoadError(message)
      errorHandler.current?.(message)
    })

    return () => {
      alive = false
    }
  }, [bytes, w, d, h, modelRotation[0], modelRotation[1], modelRotation[2]])

  return (
    <group
      position={[x, elevation + h / 2, z]}
      rotation={[0, rotation, 0]}
      onPointerDown={e => {
        e.stopPropagation()
        onSelect()
        onDragStart(id, e.point.x, e.point.z)
        if (e.nativeEvent.target instanceof HTMLElement) {
          e.nativeEvent.target.setPointerCapture(e.pointerId)
        }
      }}
      onPointerMove={e => onDragMove(id, e.point.x, e.point.z)}
      onPointerUp={e => {
        onDragEnd(id)
        if (e.nativeEvent.target instanceof HTMLElement) {
          e.nativeEvent.target.releasePointerCapture(e.pointerId)
        }
      }}
      onPointerCancel={() => onDragEnd(id)}
      onClick={e => {
        e.stopPropagation()
        onSelect()
      }}
    >
      {model ? <primitive object={model} /> : (
        <group>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color={loadError ? '#d97757' : '#9ca3af'} transparent opacity={loadError ? 0.72 : 0.28} wireframe />
          </mesh>
          {loadError && <mesh position={[0, h / 2 + 0.025, 0]}>
            <boxGeometry args={[Math.min(w, 0.18), 0.035, Math.min(d, 0.18)]} />
            <meshBasicMaterial color="#d97757" />
          </mesh>}
        </group>
      )}
      {active && (
        <mesh position={[0, -h / 2 + .012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.max(w, d) * .57, Math.max(w, d) * .61, 48]} />
          <meshBasicMaterial color="#c88d4d" />
        </mesh>
      )}
    </group>
  )
}
