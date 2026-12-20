import { createJsonStore, PLAYGROUND_STORAGE_KEYS } from '../lib/persistence'
import { usePersistedStore } from '../lib/react/use-persisted-store'

export interface ScreenSize {
  width: number
  height: number
}

export interface ScreenSizePreset {
  label: string
  width: number
  height: number
}

export const SCREEN_SIZE_PRESETS: ScreenSizePreset[] = [
  { label: '640 × 480', width: 640, height: 480 },
  { label: '800 × 600', width: 800, height: 600 },
  { label: '1024 × 768', width: 1024, height: 768 },
  { label: '1280 × 1024', width: 1280, height: 1024 },
  { label: '1600 × 1200', width: 1600, height: 1200 },
]

const DEFAULT_SIZE: ScreenSize = { width: 1024, height: 768 }

const PRESET_KEYS = new Set(
  SCREEN_SIZE_PRESETS.map(p => `${p.width}x${p.height}`),
)

function isValidPreset(size: ScreenSize): boolean {
  return PRESET_KEYS.has(`${size.width}x${size.height}`)
}

function parseStoredScreenSize(value: unknown): ScreenSize | null {
  if (!value || typeof value !== 'object')
    return null

  const { width, height } = value as Partial<ScreenSize>

  if (
    typeof width !== 'number'
    || typeof height !== 'number'
    || !Number.isFinite(width)
    || !Number.isFinite(height)
    || width <= 0
    || height <= 0
  ) {
    return null
  }

  const candidate: ScreenSize = { width, height }
  return isValidPreset(candidate)
    ? candidate
    : null
}

const screenSizeStore = createJsonStore(
  PLAYGROUND_STORAGE_KEYS.screenSize,
  DEFAULT_SIZE,
  parseStoredScreenSize,
  ({ width, height }) => ({ width, height }),
)

export function areScreenSizesEqual(a: ScreenSize, b: ScreenSize): boolean {
  return a.width === b.width && a.height === b.height
}

export function useScreenSize(): [ScreenSize, (next: ScreenSize) => void] {
  const [size] = usePersistedStore(screenSizeStore)

  const setSize = (next: ScreenSize): void => {
    if (isValidPreset(next))
      screenSizeStore.set(next)
  }

  return [size, setSize]
}
