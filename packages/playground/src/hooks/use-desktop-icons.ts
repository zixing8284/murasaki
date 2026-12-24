import type { DesktopIconAssets, DesktopIconSchemeId } from '../lib/desktop-themes'
import { getDesktopIconAssets, isDesktopIconSchemeId, parseStoredCustomDesktopIcons } from '../lib/desktop-themes'
import { createJsonStore, PLAYGROUND_STORAGE_KEYS } from '../lib/persistence'
import { usePersistedStore } from '../lib/react/use-persisted-store'

const desktopIconSchemeStore = createJsonStore<DesktopIconSchemeId>(
  PLAYGROUND_STORAGE_KEYS.desktopIconScheme,
  'default',
  value => isDesktopIconSchemeId(value)
    ? value
    : null,
)

const customDesktopIconsStore = createJsonStore<Partial<DesktopIconAssets> | null>(
  PLAYGROUND_STORAGE_KEYS.customDesktopIcons,
  null,
  value => value === null
    ? null
    : parseStoredCustomDesktopIcons(value),
)

export function useDesktopIconScheme(): [DesktopIconSchemeId, (next: DesktopIconSchemeId) => void] {
  return usePersistedStore(desktopIconSchemeStore)
}

export function useCustomDesktopIcons(): [Partial<DesktopIconAssets> | null, (next: Partial<DesktopIconAssets> | null) => void] {
  return usePersistedStore(customDesktopIconsStore)
}

export function useDesktopIconAssets(): DesktopIconAssets {
  const [schemeId] = useDesktopIconScheme()
  const [customIcons] = useCustomDesktopIcons()
  return getDesktopIconAssets(schemeId, customIcons)
}
