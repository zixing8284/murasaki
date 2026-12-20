import { useState } from 'react'
import { useKeyedLoad } from '../lib/react/use-keyed-load'
import { getWallpaperImageBlob, isCustomWallpaperId } from '../lib/wallpaper-storage'

export function useCustomWallpaperUrl(wallpaperId: string): string | null {
  const [resolved, setResolved] = useState<{ id: string, url: string } | null>(null)
  const isCustom = isCustomWallpaperId(wallpaperId)

  useKeyedLoad(
    isCustom
      ? wallpaperId
      : null,
    async () => {
      const blob = await getWallpaperImageBlob(wallpaperId)
      return blob
        ? URL.createObjectURL(blob)
        : null
    },
    {
      onLoad(url) {
        if (url)
          setResolved({ id: wallpaperId, url })
      },
      dispose(url) {
        if (url)
          URL.revokeObjectURL(url)
      },
    },
  )

  return isCustom
    ? resolved?.url ?? null
    : null
}
