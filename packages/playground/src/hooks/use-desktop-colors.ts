import { createColorStore, PLAYGROUND_STORAGE_KEYS } from '../lib/persistence'
import { usePersistedStore } from '../lib/react/use-persisted-store'

const DEFAULT_COLOR = '#008080'

const desktopBgColorStore = createColorStore(PLAYGROUND_STORAGE_KEYS.desktopBgColor, DEFAULT_COLOR)
const iconLabelBgColorStore = createColorStore(PLAYGROUND_STORAGE_KEYS.iconLabelBgColor, DEFAULT_COLOR)

export function useDesktopBgColor(): [string, (nextColor: string) => void] {
  return usePersistedStore(desktopBgColorStore)
}

export function useIconLabelBgColor(): [string, (nextColor: string) => void] {
  return usePersistedStore(iconLabelBgColorStore)
}
