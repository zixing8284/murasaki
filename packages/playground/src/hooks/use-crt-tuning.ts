import { createJsonStore, PLAYGROUND_STORAGE_KEYS } from '../lib/persistence'
import { usePersistedStore } from '../lib/react/use-persisted-store'

export interface CrtTuningSettings {
  scanlineOpacity: number
  jitterAmount: number
  rollDuration: number
  rollOpacity: number
}

const defaultCrtTuningSettings: CrtTuningSettings = {
  scanlineOpacity: 0.24,
  jitterAmount: 0.28,
  rollDuration: 18,
  rollOpacity: 0.08,
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function normalizeCrtTuningSettings(settings: CrtTuningSettings): CrtTuningSettings {
  return {
    scanlineOpacity: clamp(settings.scanlineOpacity, 0, 0.6),
    jitterAmount: clamp(settings.jitterAmount, 0, 2),
    rollDuration: clamp(settings.rollDuration, 8, 40),
    rollOpacity: clamp(settings.rollOpacity, 0, 0.25),
  }
}

function parseStoredCrtTuningSettings(value: unknown): CrtTuningSettings | null {
  if (!value || typeof value !== 'object')
    return null

  const { scanlineOpacity, jitterAmount, rollDuration, rollOpacity } = value as Partial<CrtTuningSettings>

  if (
    typeof scanlineOpacity !== 'number'
    || typeof jitterAmount !== 'number'
    || typeof rollDuration !== 'number'
    || typeof rollOpacity !== 'number'
    || !Number.isFinite(scanlineOpacity)
    || !Number.isFinite(jitterAmount)
    || !Number.isFinite(rollDuration)
    || !Number.isFinite(rollOpacity)
  ) {
    return null
  }

  return normalizeCrtTuningSettings({
    scanlineOpacity,
    jitterAmount,
    rollDuration,
    rollOpacity,
  })
}

const crtTuningStore = createJsonStore(
  PLAYGROUND_STORAGE_KEYS.crtTuning,
  defaultCrtTuningSettings,
  parseStoredCrtTuningSettings,
  normalizeCrtTuningSettings,
)

export function areCrtTuningSettingsEqual(a: CrtTuningSettings, b: CrtTuningSettings): boolean {
  return a.scanlineOpacity === b.scanlineOpacity
    && a.jitterAmount === b.jitterAmount
    && a.rollDuration === b.rollDuration
    && a.rollOpacity === b.rollOpacity
}

export function useCrtTuning(): [CrtTuningSettings, (nextSettings: CrtTuningSettings) => void] {
  return usePersistedStore(crtTuningStore)
}
