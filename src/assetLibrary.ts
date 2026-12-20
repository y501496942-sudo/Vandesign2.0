export type AssetCategory = 'bed' | 'sofa' | 'cabinet' | 'kitchen' | 'table' | 'fridge' | 'sink' | 'cooktop' | 'hood' | 'microwave' | 'bath' | 'other'
export type AssetMetadata = { category?: AssetCategory; brand?: string; model?: string; productUrl?: string; realWidthMm?: number; realDepthMm?: number; realHeightMm?: number; licenseSource?: string; suitability?: 'rv-dedicated' | 'portable-camping' | 'general-reference'; mounting?: 'fixed-installation' | 'portable' | 'unknown'; notes?: string; modelRotationX?: number; modelRotationY?: number; modelRotationZ?: number }
export type StoredAsset = { id: string; name: string; bytes: ArrayBuffer; createdAt: number; metadata?: AssetMetadata; assetType?: 'model' | 'texture'; mimeType?: string }
const DB_NAME = 'vandesign2-assets'
const STORE = 'models'
function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
export async function listAssets(): Promise<StoredAsset[]> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE, 'readonly').objectStore(STORE).getAll()
    request.onsuccess = () => resolve(request.result as StoredAsset[])
    request.onerror = () => reject(request.error)
  })
}
export async function putAsset(asset: StoredAsset): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE, 'readwrite').objectStore(STORE).put(asset)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}
export function encodeBuffer(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(binary)
}
export function decodeBuffer(value: string): ArrayBuffer {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes.buffer
}

/** Validate a GLB v2 container before storing or parsing an imported model. */
export function validateGlbBuffer(buffer: ArrayBuffer, maxBytes = 25 * 1024 * 1024): string | null {
  if (buffer.byteLength < 20) return '文件太小，不是完整的 GLB 模型'
  if (buffer.byteLength > maxBytes) return '模型文件不能超过 25 MB'
  const view = new DataView(buffer)
  if (view.getUint32(0, true) !== 0x46546c67) return '文件头不是 GLB（glTF）格式'
  if (view.getUint32(4, true) !== 2) return '目前仅支持 GLB 2.0 格式'
  if (view.getUint32(8, true) !== buffer.byteLength) return 'GLB 声明长度与实际文件长度不一致'
  let offset = 12
  let chunkIndex = 0
  let jsonFound = false
  while (offset < buffer.byteLength) {
    if (offset + 8 > buffer.byteLength) return 'GLB 分块头不完整，文件可能已损坏'
    const chunkLength = view.getUint32(offset, true)
    const chunkType = view.getUint32(offset + 4, true)
    const chunkStart = offset + 8
    const chunkEnd = chunkStart + chunkLength
    if (chunkLength % 4 !== 0 || chunkEnd > buffer.byteLength || chunkEnd < chunkStart) return 'GLB 分块长度无效，文件可能已损坏'
    if (chunkIndex === 0 && chunkType !== 0x4e4f534a) return 'GLB 缺少首个 JSON 数据块'
    if (chunkType === 0x4e4f534a) {
      if (jsonFound || chunkIndex !== 0) return 'GLB JSON 数据块位置无效'
      jsonFound = true
      try {
        const jsonText = new TextDecoder().decode(new Uint8Array(buffer, chunkStart, chunkLength)).trim()
        const document = JSON.parse(jsonText) as { asset?: { version?: string } }
        if (!document.asset?.version || !/^2\./.test(document.asset.version)) return '模型内部 glTF 版本不是 2.x'
      } catch { return 'GLB 内部 JSON 无法解析，文件可能已损坏' }
    }
    offset = chunkEnd
    chunkIndex += 1
  }
  if (!jsonFound || offset !== buffer.byteLength) return 'GLB 数据块不完整'
  return null
}