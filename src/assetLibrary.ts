export type AssetCategory = 'bed' | 'sofa' | 'cabinet' | 'kitchen' | 'table' | 'fridge' | 'sink' | 'cooktop' | 'hood' | 'microwave' | 'bath' | 'other'
export type AssetMetadata = { category?: AssetCategory; brand?: string; model?: string; productUrl?: string; realWidthMm?: number; realDepthMm?: number; realHeightMm?: number; licenseSource?: string; suitability?: 'rv-dedicated' | 'portable-camping' | 'general-reference'; mounting?: 'fixed-installation' | 'portable' | 'unknown'; notes?: string }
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
