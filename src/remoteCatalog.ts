import type { AssetCategory } from './assetLibrary'

/**
 * Curated RV-specific model catalog.
 *
 * Only add assets after verifying:
 * - the model is purpose-built for RV / campervan use, or is a clearly labeled
 *   RV-compatible product reference;
 * - a direct, working GLB URL;
 * - redistribution / embedding permissions;
 * - dimensions and source metadata.
 *
 * Generic household furniture must not be listed as RV furniture.
 */
export const remoteCatalog = [] as const satisfies readonly {
  id: string
  name: string
  description: string
  category: AssetCategory
  downloadUrl: string
  sourceUrl: string
  triangles: number
  fileSize: string
  notes: string
}[]
