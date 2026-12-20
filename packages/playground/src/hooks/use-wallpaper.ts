import type { WallpaperMode, WallpaperSettings } from '../lib/wallpapers'
import { createJsonStore, PLAYGROUND_STORAGE_KEYS } from '../lib/persistence'
import { usePersistedStore } from '../lib/react/use-persisted-store'
import { isCustomWallpaperId } from '../lib/wallpaper-storage'
import { getDefaultWallpaperSettings, getWallpaperEntry, WALLPAPERS } from '../lib/wallpapers'

function isValidMode(value: unknown): value is WallpaperMode {
  return value === 'tiled' || value === 'centered' || value === 'stretch' || value === 'fill'
}

function parseStoredWallpaperSettings(value: unknown): WallpaperSettings | null {
  if (!value || typeof value !== 'object')
    return null

  const { id, mode } = value as Partial<WallpaperSettings>

  if (typeof id !== 'string' || !isValidMode(mode))
    return null

  if (!isCustomWallpaperId(id) && !WALLPAPERS.some(w => w.id === id))
    return null

  return { id, mode }
}

const wallpaperStore = createJsonStore(
  PLAYGROUND_STORAGE_KEYS.wallpaper,
  getDefaultWallpaperSettings(),
  parseStoredWallpaperSettings,
  ({ id, mode }) => ({ id, mode }),
)

export function areWallpaperSettingsEqual(a: WallpaperSettings, b: WallpaperSettings): boolean {
  return a.id === b.id && a.mode === b.mode
}

export function useWallpaper(): [WallpaperSettings, (next: WallpaperSettings) => void] {
  const [settings] = usePersistedStore(wallpaperStore)

  const setSettings = (next: WallpaperSettings): void => {
    if (!isCustomWallpaperId(next.id) && !getWallpaperEntry(next.id))
      return
    wallpaperStore.set(next)
  }

  return [settings, setSettings]
}
