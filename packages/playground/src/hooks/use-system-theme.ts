import type { DesktopThemeDefinition, SystemThemeColors } from '../lib/desktop-themes'
import {
  applyCustomSystemColorsToDocument,
  parseStoredSavedDesktopThemes,
  parseStoredSystemThemeColors,
} from '../lib/desktop-themes'
import { createJsonStore, PLAYGROUND_STORAGE_KEYS } from '../lib/persistence'
import { usePersistedStore } from '../lib/react/use-persisted-store'

function parseNullableString(value: unknown): string | null | undefined {
  if (value === null)
    return null
  if (typeof value === 'string')
    return value
  return undefined
}

const customSystemColorsStore = createJsonStore<SystemThemeColors | null>(
  PLAYGROUND_STORAGE_KEYS.customSystemColors,
  null,
  value => value === null
    ? null
    : parseStoredSystemThemeColors(value),
)

const customSystemColorsLabelStore = createJsonStore<string | null>(
  PLAYGROUND_STORAGE_KEYS.customSystemColorsLabel,
  null,
  (value) => {
    const parsed = parseNullableString(value)
    return parsed === undefined
      ? null
      : parsed
  },
)

const activeDesktopThemeIdStore = createJsonStore<string | null>(
  PLAYGROUND_STORAGE_KEYS.activeDesktopThemeId,
  null,
  (value) => {
    const parsed = parseNullableString(value)
    return parsed === undefined
      ? null
      : parsed
  },
)

const savedDesktopThemesStore = createJsonStore<DesktopThemeDefinition[]>(
  PLAYGROUND_STORAGE_KEYS.savedDesktopThemes,
  [],
  value => parseStoredSavedDesktopThemes(value),
)

export function useCustomSystemColors(): [SystemThemeColors | null, (next: SystemThemeColors | null) => void] {
  const [colors] = usePersistedStore(customSystemColorsStore)
  const setColors = (next: SystemThemeColors | null): void => {
    customSystemColorsStore.set(next)
    applyCustomSystemColorsToDocument(next)
  }
  return [colors, setColors]
}

export function useCustomSystemColorsLabel(): [string | null, (next: string | null) => void] {
  return usePersistedStore(customSystemColorsLabelStore)
}

export function useActiveDesktopThemeId(): [string | null, (next: string | null) => void] {
  return usePersistedStore(activeDesktopThemeIdStore)
}

export function useSavedDesktopThemes(): [DesktopThemeDefinition[], (next: DesktopThemeDefinition[]) => void] {
  return usePersistedStore(savedDesktopThemesStore)
}
