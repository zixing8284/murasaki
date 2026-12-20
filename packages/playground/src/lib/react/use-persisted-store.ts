import type { PersistedStore } from '../persistence'
import { useSyncExternalStore } from 'react'

export function usePersistedStore<T>(store: PersistedStore<T>): [T, (next: T) => void] {
  const value = useSyncExternalStore(store.subscribe, store.get, store.getServerSnapshot)
  return [value, store.set]
}
