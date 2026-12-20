import { PLAYGROUND_STORAGE_KEYS, readJsonStorageItem, writeJsonStorageItem } from '../../lib/persistence'

interface StoredPosition {
  left: number
  top: number
}

type StoredPositionMap = Record<string, StoredPosition>

function parseStoredPositionMap(value: unknown): StoredPositionMap | null {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    return null
  const result: StoredPositionMap = {}
  for (const [key, pos] of Object.entries(value as Record<string, unknown>)) {
    if (
      pos != null
      && typeof pos === 'object'
      && !Array.isArray(pos)
      && typeof (pos as Record<string, unknown>).left === 'number'
      && typeof (pos as Record<string, unknown>).top === 'number'
      && Number.isFinite((pos as StoredPosition).left)
      && Number.isFinite((pos as StoredPosition).top)
    ) {
      result[key] = {
        left: (pos as StoredPosition).left,
        top: (pos as StoredPosition).top,
      }
    }
  }
  return result
}

function readAll(): StoredPositionMap {
  return (
    readJsonStorageItem(
      'session',
      PLAYGROUND_STORAGE_KEYS.windowPositions,
      parseStoredPositionMap,
    ) ?? {}
  )
}

export function readWindowPosition(appId: string): StoredPosition | null {
  return readAll()[appId] ?? null
}

export function writeWindowPosition(appId: string, position: StoredPosition): void {
  const all = readAll()
  all[appId] = position
  writeJsonStorageItem('session', PLAYGROUND_STORAGE_KEYS.windowPositions, all)
}
