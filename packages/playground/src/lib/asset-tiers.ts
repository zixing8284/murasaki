export type AssetTier = 'shell' | 'critical' | 'warm' | 'programs'

export const MANIFEST_SCAN_ROOTS = ['icons', 'wallpaper', 'cursor'] as const

const WARM_PATH_PREFIXES = ['/wallpaper/'] as const

export const CRITICAL_OVERRIDES = new Set<string>(['/wallpaper/SoapBubbles.bmp'])

const LARGE_ASSET_BYTES = 24 * 1024

const IMAGE_EXTENSIONS = new Set([
  'png',
  'gif',
  'jpg',
  'jpeg',
  'webp',
  'bmp',
  'svg',
  'ico',
])

export function isImageAsset(publicPath: string): boolean {
  const ext = publicPath.slice(publicPath.lastIndexOf('.') + 1).toLowerCase()
  return IMAGE_EXTENSIONS.has(ext)
}

export function classifyAsset(publicPath: string, size = 0): AssetTier {
  if (publicPath.startsWith('/programs/')) {
    return 'programs'
  }
  if (CRITICAL_OVERRIDES.has(publicPath)) {
    return 'critical'
  }
  for (const prefix of WARM_PATH_PREFIXES) {
    if (publicPath.startsWith(prefix)) {
      return 'warm'
    }
  }
  if (isImageAsset(publicPath) && size > LARGE_ASSET_BYTES) {
    return 'warm'
  }
  return 'critical'
}
