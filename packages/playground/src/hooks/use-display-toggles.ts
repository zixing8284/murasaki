import { createBooleanStore, PLAYGROUND_STORAGE_KEYS } from '../lib/persistence'
import { usePersistedStore } from '../lib/react/use-persisted-store'

const crtEffectStore = createBooleanStore(PLAYGROUND_STORAGE_KEYS.crtEffect, false)
const fillScreenStore = createBooleanStore(PLAYGROUND_STORAGE_KEYS.fillScreen, false)
const gradientTitlebarStore = createBooleanStore(PLAYGROUND_STORAGE_KEYS.gradientTitlebar, true)
const monitorFrameStore = createBooleanStore(PLAYGROUND_STORAGE_KEYS.monitorFrame, false)

export function useCrtEffect(): [boolean, (enabled: boolean) => void] {
  return usePersistedStore(crtEffectStore)
}

export function useFillScreen(): [boolean, (enabled: boolean) => void] {
  return usePersistedStore(fillScreenStore)
}

export function useGradientTitlebar(): [boolean, (enabled: boolean) => void] {
  return usePersistedStore(gradientTitlebarStore)
}

export function useMonitorFrame(): [boolean, (enabled: boolean) => void] {
  return usePersistedStore(monitorFrameStore)
}
