import type { AssetCategory } from './assetLibrary'

export type RemoteCatalogEntry = {
  id: string
  name: string
  description: string
  category: AssetCategory
  downloadUrl: string
  sourceUrl: string
  triangles: number
  fileSize: string
  notes: string
}

/**
 * Curated RV-specific model catalog.
 * Add entries only after verifying RV suitability, a working GLB URL,
 * redistribution permission, and trustworthy product/source metadata.
 * Generic household furniture must never be presented as RV furniture.
 */
export const remoteCatalog: readonly RemoteCatalogEntry[] = []
