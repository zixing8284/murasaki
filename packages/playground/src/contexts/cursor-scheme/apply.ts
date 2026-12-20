import type { CursorSchemeId } from '../../lib/cursor-scheme'
import { assetPath } from '../../lib/asset-path'
import { CURSOR_SCHEMES, DEFAULT_CURSOR_SCHEME_ID, isCursorSchemeId } from '../../lib/cursor-scheme'
import { createPersistedStore, PLAYGROUND_STORAGE_KEYS } from '../../lib/persistence'

export const cursorSchemeStore = createPersistedStore<CursorSchemeId>({
  key: PLAYGROUND_STORAGE_KEYS.cursorScheme,
  fallback: DEFAULT_CURSOR_SCHEME_ID,
  decode: raw => isCursorSchemeId(raw)
    ? raw
    : null,
  encode: id => id,
})

function preloadScheme(id: CursorSchemeId): void {
  const scheme = CURSOR_SCHEMES[id]
  for (const pointer of scheme.pointers) {
    const image = new Image()
    image.src = assetPath(`${scheme.basePath}/${pointer.file}`)
  }
}

function applySchemeAttribute(id: CursorSchemeId): void {
  const root = document.documentElement
  if (id === DEFAULT_CURSOR_SCHEME_ID)
    delete root.dataset.cursorScheme
  else
    root.dataset.cursorScheme = id
}

export function applyCursorScheme(id: CursorSchemeId): void {
  applySchemeAttribute(id)
  preloadScheme(id)
}

export function applyStoredCursorScheme(): void {
  applyCursorScheme(cursorSchemeStore.get())
}
