import type { Cancel } from '../../../lib/timing'
import type { WebampCI, WebampWindowKey } from './functions'
import { PLAYGROUND_STORAGE_KEYS, readJsonStorageItem, writeJsonStorageItem } from '../../../lib/persistence'
import { useSync } from '../../../lib/react/use-sync'
import { scheduleFrame, scheduleInterval } from '../../../lib/timing'
import {
  findMilkdropSpot,
  getButterchurnGlobal,
  getButterchurnPresetsGlobal,
  hasBundledMilkdropAssets,
  loadButterchurnPresetsScript,
  loadButterchurnScript,
  pickPresetIndex,
  PRESET_CYCLE_MS,
} from './functions'

const BLACKLIST_MAX = 200

interface ButterchurnPreset {
  name: string
  preset: unknown
}

function parseBlacklist(value: unknown): string[] | null {
  if (!Array.isArray(value))
    return []
  return value.filter((item): item is string => typeof item === 'string')
}

function readBlacklist(): Set<string> {
  return new Set(readJsonStorageItem('session', PLAYGROUND_STORAGE_KEYS.webampMilkdropBlacklist, parseBlacklist) ?? [])
}

function writeBlacklist(blacklist: ReadonlySet<string>): void {
  const arr = Array.from(blacklist).slice(-BLACKLIST_MAX)
  writeJsonStorageItem('session', PLAYGROUND_STORAGE_KEYS.webampMilkdropBlacklist, arr)
}

export function markPresetBroken(name: string): void {
  const blacklist = readBlacklist()
  if (blacklist.has(name))
    return
  blacklist.add(name)
  writeBlacklist(blacklist)
}

function dispatchSelectedPreset(webamp: WebampCI, blacklist: ReadonlySet<string>): void {
  const index = pickPresetIndex(webamp.store.getState(), blacklist)
  if (index < 0)
    return
  webamp.store.dispatch({ addToHistory: true, index, type: 'PRESET_REQUESTED' })
  webamp.store.dispatch({ index, type: 'SELECT_PRESET_AT_INDEX' })
}

function isWindowOpen(webamp: WebampCI, key: WebampWindowKey): boolean {
  return Boolean(webamp.store.getState().windows?.genWindows?.[key]?.open)
}

function isMilkdropLive(webamp: WebampCI): boolean {
  const state = webamp.store.getState()
  return Boolean(state.windows?.genWindows?.milkdrop?.open && state.milkdrop?.butterchurn)
}

function hasPresets(webamp: WebampCI): boolean {
  return Boolean(webamp.store.getState().milkdrop?.presets?.length)
}

function repositionMilkdropAdjacentToMain(
  webamp: WebampCI,
  host: HTMLElement | null,
): void {
  const state = webamp.store.getState()
  const main = state.windows?.genWindows?.main?.position
  if (!main)
    return
  const milkdrop = findMilkdropSpot(main, host)
  webamp.store.dispatch({
    absolute: false,
    positions: { milkdrop },
    type: 'UPDATE_WINDOW_POSITIONS',
  })
}

function bindMilkdrop(
  instance: WebampCI,
  containerRef: { current: HTMLDivElement | null },
): () => void {
  let disposed = false
  let butterchurnLoaded = false
  let cancelCycle: Cancel | undefined
  let cancelReposition: Cancel | undefined
  let lastMilkdropOpen = isWindowOpen(instance, 'milkdrop')
  const blacklist = readBlacklist()

  const scheduleCycle = (): void => {
    cancelCycle?.()
    cancelCycle = scheduleInterval(() => {
      if (!disposed && isMilkdropLive(instance))
        dispatchSelectedPreset(instance, blacklist)
    }, PRESET_CYCLE_MS)
  }

  const activateExistingPresets = (): boolean => {
    if (!hasPresets(instance))
      return false
    dispatchSelectedPreset(instance, blacklist)
    scheduleCycle()
    return true
  }

  const registerPresets = (): void => {
    if (activateExistingPresets() || hasBundledMilkdropAssets(instance))
      return
    void loadButterchurnPresetsScript()
      .then(() => {
        if (disposed)
          return
        const presetsObj = getButterchurnPresetsGlobal()
        if (!presetsObj)
          return
        const presets: ButterchurnPreset[] = Object.entries(presetsObj).map(
          ([name, preset]) => ({ name, preset }),
        )
        instance.store.dispatch({ presets, type: 'GOT_BUTTERCHURN_PRESETS' })
        dispatchSelectedPreset(instance, blacklist)
        scheduleCycle()
      })
      .catch(() => undefined)
  }

  const ensureButterchurn = (): void => {
    if (butterchurnLoaded)
      return
    if (instance.store.getState().milkdrop?.butterchurn) {
      butterchurnLoaded = true
      registerPresets()
      return
    }
    butterchurnLoaded = true
    void loadButterchurnScript()
      .then(() => {
        if (disposed)
          return
        const butterchurn = getButterchurnGlobal()
        if (!butterchurn) {
          butterchurnLoaded = false
          return
        }
        instance.store.dispatch({ butterchurn, type: 'GOT_BUTTERCHURN' })
        registerPresets()
      })
      .catch(() => {
        butterchurnLoaded = false
      })
  }

  const storeUnsubscribe = instance.store.subscribe(() => {
    if (disposed)
      return
    const milkdropOpen = isWindowOpen(instance, 'milkdrop')
    if (milkdropOpen && !lastMilkdropOpen) {
      lastMilkdropOpen = true
      cancelReposition?.()
      cancelReposition = scheduleFrame(() => {
        if (!disposed)
          repositionMilkdropAdjacentToMain(instance, containerRef.current)
      })
      ensureButterchurn()
      return
    }
    lastMilkdropOpen = milkdropOpen
  })

  const presetsUnsubscribe = instance._actionEmitter.on('GOT_BUTTERCHURN_PRESETS', () => {
    if (!disposed && isMilkdropLive(instance))
      activateExistingPresets()
  })

  const trackUnsubscribe = instance.onTrackDidChange(() => {
    if (!disposed && isMilkdropLive(instance))
      dispatchSelectedPreset(instance, blacklist)
  })

  return () => {
    disposed = true
    cancelReposition?.()
    cancelCycle?.()
    storeUnsubscribe()
    presetsUnsubscribe()
    trackUnsubscribe()
  }
}

export function useWebampMilkdrop(
  instance: WebampCI | null,
  containerRef: { current: HTMLDivElement | null },
): void {
  useSync(instance, webamp => webamp
    ? bindMilkdrop(webamp, containerRef)
    : undefined)
}
