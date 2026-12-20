import type { Cancel } from '../../../lib/timing'
import type { Point, WebampCI } from './functions'
import { PLAYGROUND_STORAGE_KEYS, readJsonStorageItem, removeStorageItem, writeJsonStorageItem } from '../../../lib/persistence'
import { useSync } from '../../../lib/react/use-sync'
import { scheduleTimeout } from '../../../lib/timing'
import {
  clearStoredSkinMuseumUrl,
} from './functions'

const WRITE_DEBOUNCE_MS = 200

interface StoredPosition {
  main: Point
}

function parseStoredPosition(value: unknown): StoredPosition | null {
  if (!value || typeof value !== 'object')
    return null
  const main = (value as Partial<StoredPosition>).main
  if (!main || typeof main.x !== 'number' || typeof main.y !== 'number')
    return null
  if (!Number.isFinite(main.x) || !Number.isFinite(main.y))
    return null
  return {
    main: { x: main.x, y: main.y },
  }
}

export function readStoredMainPosition(): Point | null {
  return readJsonStorageItem('session', PLAYGROUND_STORAGE_KEYS.webampPosition, parseStoredPosition)?.main ?? null
}

export function writeStoredMainPosition(main: Point): void {
  writeJsonStorageItem('session', PLAYGROUND_STORAGE_KEYS.webampPosition, { main } satisfies StoredPosition)
}

export function clearStoredMainPosition(): void {
  removeStorageItem('session', PLAYGROUND_STORAGE_KEYS.webampPosition)
}

export function useWebampPersistence(instance: WebampCI | null): void {
  useSync(instance, (webamp) => {
    if (!webamp)
      return undefined

    let cancelWrite: Cancel | undefined

    const unsubscribePosition = webamp._actionEmitter.on('UPDATE_WINDOW_POSITIONS', () => {
      cancelWrite?.()
      cancelWrite = scheduleTimeout(() => {
        const main = webamp.store.getState().windows?.genWindows?.main
        if (main?.position)
          writeStoredMainPosition(main.position)
      }, WRITE_DEBOUNCE_MS)
    })

    const unsubscribeDefaultSkin = webamp._actionEmitter.on('LOAD_DEFAULT_SKIN', () => {
      clearStoredSkinMuseumUrl()
    })

    return () => {
      cancelWrite?.()
      unsubscribePosition()
      unsubscribeDefaultSkin()
    }
  })
}
