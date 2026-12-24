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

const CURSOR_CSS_VAR_MAP = [
  { cssVar: '--cursor-default', file: 'normal.cur', fallback: 'default' },
  { cssVar: '--cursor-pointer', file: 'normal.cur', fallback: 'default' },
  { cssVar: '--cursor-text', file: 'text.cur', fallback: 'text' },
  { cssVar: '--cursor-help', file: 'help.cur', fallback: 'help' },
  { cssVar: '--cursor-not-allowed', file: 'not-allowed.cur', fallback: 'not-allowed' },
  { cssVar: '--cursor-move', file: 'move.cur', fallback: 'move' },
  { cssVar: '--cursor-ew-resize', file: 'ew-resize.cur', fallback: 'ew-resize' },
  { cssVar: '--cursor-ns-resize', file: 'ns-resize.cur', fallback: 'ns-resize' },
  { cssVar: '--cursor-nwse-resize', file: 'nwse-resize.cur', fallback: 'nwse-resize' },
  { cssVar: '--cursor-nesw-resize', file: 'nesw-resize.cur', fallback: 'nesw-resize' },
  { cssVar: '--cursor-link', file: 'link.cur', fallback: 'pointer' },
  { cssVar: '--cursor-progress', file: 'working.cur', fallback: 'progress' },
  { cssVar: '--cursor-wait', file: 'busy.cur', fallback: 'wait' },
] as const

function preloadScheme(id: CursorSchemeId): void {
  if (typeof Image === 'undefined')
    return
  const scheme = CURSOR_SCHEMES[id] ?? CURSOR_SCHEMES[DEFAULT_CURSOR_SCHEME_ID]
  for (const pointer of scheme.pointers) {
    const image = new Image()
    image.src = assetPath(`${scheme.basePath}/${pointer.file}`)
  }
}

function applySchemeStyles(id: CursorSchemeId): void {
  if (typeof document === 'undefined')
    return
  const root = document.documentElement
  const style = root.style
  const scheme = CURSOR_SCHEMES[id] ?? CURSOR_SCHEMES[DEFAULT_CURSOR_SCHEME_ID]

  if (id === DEFAULT_CURSOR_SCHEME_ID) {
    delete root.dataset.cursorScheme
    for (const { cssVar } of CURSOR_CSS_VAR_MAP) {
      style.removeProperty(cssVar)
    }
    return
  }

  root.dataset.cursorScheme = id
  for (const { cssVar, file, fallback } of CURSOR_CSS_VAR_MAP) {
    const url = assetPath(`${scheme.basePath}/${file}`)
    style.setProperty(cssVar, `url("${url}"), ${fallback}`)
  }
}

export function applyCursorScheme(id: CursorSchemeId): void {
  applySchemeStyles(id)
  preloadScheme(id)
}

export function applyStoredCursorScheme(): void {
  applyCursorScheme(cursorSchemeStore.get())
}
