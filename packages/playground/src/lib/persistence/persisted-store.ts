import type { StorageArea } from './storage'
import { readStorageItem, writeStorageItem } from './storage'

export interface PersistedStore<T> {
  get: () => T
  getServerSnapshot: () => T
  set: (next: T) => void
  subscribe: (listener: () => void) => () => void
}

interface PersistedStoreOptions<T> {
  key: string
  fallback: T
  decode: (raw: string) => T | null
  encode: (value: T) => string
  area?: StorageArea
}

export function createPersistedStore<T>({ key, fallback, decode, encode, area = 'local' }: PersistedStoreOptions<T>): PersistedStore<T> {
  const listeners = new Set<() => void>()
  let primed = false
  let cachedRaw: string | null = null
  let cachedValue = fallback

  return {
    get() {
      const raw = readStorageItem(area, key)
      if (primed && raw === cachedRaw)
        return cachedValue
      primed = true
      cachedRaw = raw
      cachedValue = raw === null
        ? fallback
        : decode(raw) ?? fallback
      return cachedValue
    },
    getServerSnapshot: () => fallback,
    set(next) {
      writeStorageItem(area, key, encode(next))
      for (const listener of listeners) listener()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

export function createJsonStore<T>(key: string, fallback: T, validate: (value: unknown) => T | null, normalize: (value: T) => T = value => value): PersistedStore<T> {
  return createPersistedStore({
    key,
    fallback,
    decode(raw) {
      try {
        return validate(JSON.parse(raw) as unknown)
      }
      catch {
        return null
      }
    },
    encode: value => JSON.stringify(normalize(value)),
  })
}

export function createBooleanStore(key: string, fallback: boolean): PersistedStore<boolean> {
  return createPersistedStore({
    key,
    fallback,
    decode: raw => raw !== 'false',
    encode: String,
  })
}

const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i

function normalizeHexColor(value: unknown): string | null {
  if (typeof value !== 'string')
    return null
  const normalized = value.trim().toLowerCase()
  return HEX_COLOR_PATTERN.test(normalized)
    ? normalized
    : null
}

export function createColorStore(key: string, fallback: string): PersistedStore<string> {
  const store = createPersistedStore({
    key,
    fallback,
    decode: normalizeHexColor,
    encode: value => value,
  })
  return {
    ...store,
    set(next) {
      const normalized = normalizeHexColor(next)
      if (normalized)
        store.set(normalized)
    },
  }
}
