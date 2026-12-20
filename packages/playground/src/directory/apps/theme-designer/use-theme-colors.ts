import type { ThemeId } from '@murasaki-io/react98'
import { themeIds } from '@murasaki-io/react98'
import { useRef, useState } from 'react'
import { PLAYGROUND_STORAGE_KEYS, readJsonStorageItem, removeStorageItem, writeJsonStorageItem } from '../../../lib/persistence'
import { useDebouncedCall } from '../../../lib/react/use-debounced-call'
import {
  ALL_COLOR_KEYS,
  BUTTON_FACE_DERIVED_KEYS,
  deriveFromButtonFace,
  readThemeColorsFromCss,
  TITLEBAR_DERIVED_KEYS,
} from './color-utils'
import { parseThemeFile } from './theme-file'

export type ThemeSchemeSelection = ThemeId | 'custom'

interface ThemeDraft {
  colors: Record<string, string>
  linkElements: boolean
  titlebarGradients: boolean
  currentSchemeId: ThemeSchemeSelection
}

const THEME_DRAFT_WRITE_DEBOUNCE_MS = 200

function isHexColor(value: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(value)
}

function isThemeSchemeSelection(value: unknown): value is ThemeSchemeSelection {
  return value === 'custom' || (typeof value === 'string' && themeIds.includes(value as ThemeId))
}

function parseThemeDesignerDraft(value: unknown): ThemeDraft | null {
  if (!value || typeof value !== 'object')
    return null

  const draft = value as Partial<ThemeDraft>
  if (
    typeof draft.linkElements !== 'boolean'
    || typeof draft.titlebarGradients !== 'boolean'
    || !isThemeSchemeSelection(draft.currentSchemeId)
    || !draft.colors
    || typeof draft.colors !== 'object'
  ) {
    return null
  }

  const colors: Record<string, string> = {}
  for (const key of ALL_COLOR_KEYS) {
    const color = draft.colors[key]
    if (typeof color === 'string' && isHexColor(color)) {
      colors[key] = color.toLowerCase()
    }
  }

  return {
    colors,
    linkElements: draft.linkElements,
    titlebarGradients: draft.titlebarGradients,
    currentSchemeId: draft.currentSchemeId,
  }
}

function loadInitialDraft(): ThemeDraft {
  const stored = readJsonStorageItem('local', PLAYGROUND_STORAGE_KEYS.themeDesignerDraft, parseThemeDesignerDraft)
  return {
    colors: {
      ...readThemeColorsFromCss('windows-98'),
      ...(stored?.colors ?? {}),
    },
    linkElements: stored?.linkElements ?? false,
    titlebarGradients: stored?.titlebarGradients ?? true,
    currentSchemeId: stored?.currentSchemeId ?? 'windows-98',
  }
}

function deriveAllColors({ colors, linkElements, titlebarGradients }: ThemeDraft): Record<string, string> {
  const result = { ...colors }

  if (linkElements) {
    Object.assign(result, deriveFromButtonFace(colors['button-face']))
  }

  if (!titlebarGradients) {
    result['gradient-active-title'] = result['active-title']
    result['gradient-inactive-title'] = result['inactive-title']
  }

  return result
}

export interface ThemeColorsState {
  allColors: Record<string, string>
  linkElements: boolean
  titlebarGradients: boolean
  currentSchemeId: ThemeSchemeSelection
  setColor: (key: string, hex: string) => void
  setLinkElements: (enabled: boolean) => void
  setTitlebarGradients: (enabled: boolean) => void
  loadFromThemeFile: (content: string) => void
  loadBuiltInScheme: (id: ThemeId) => void
  resetToDefaults: () => void
  isDerived: (key: string) => boolean
}

export function useThemeColors(): ThemeColorsState {
  const [draft, setDraft] = useState<ThemeDraft>(loadInitialDraft)
  const latestDraftRef = useRef(draft)
  const persistDraft = useDebouncedCall(THEME_DRAFT_WRITE_DEBOUNCE_MS)

  const commit = (update: (current: ThemeDraft) => ThemeDraft): void => {
    const next = update(latestDraftRef.current)
    latestDraftRef.current = next
    setDraft(next)
    persistDraft.call(() => writeJsonStorageItem('local', PLAYGROUND_STORAGE_KEYS.themeDesignerDraft, next))
  }

  const setColor = (key: string, hex: string): void => {
    commit(current => ({
      ...current,
      colors: { ...current.colors, [key]: hex },
      currentSchemeId: 'custom',
    }))
  }

  const setLinkElements = (enabled: boolean): void => {
    commit(current => ({ ...current, linkElements: enabled, currentSchemeId: 'custom' }))
  }

  const setTitlebarGradients = (enabled: boolean): void => {
    commit(current => ({ ...current, titlebarGradients: enabled, currentSchemeId: 'custom' }))
  }

  const loadFromThemeFile = (content: string): void => {
    const parsed = parseThemeFile(content)
    commit(current => ({
      ...current,
      colors: {
        ...current.colors,
        ...parsed,
      },
      currentSchemeId: 'custom',
    }))
  }

  const loadBuiltInScheme = (id: ThemeId): void => {
    commit(() => ({
      colors: readThemeColorsFromCss(id),
      linkElements: false,
      titlebarGradients: true,
      currentSchemeId: id,
    }))
  }

  const resetToDefaults = (): void => {
    persistDraft.cancel()
    removeStorageItem('local', PLAYGROUND_STORAGE_KEYS.themeDesignerDraft)
    const next: ThemeDraft = {
      colors: readThemeColorsFromCss('windows-98'),
      linkElements: false,
      titlebarGradients: true,
      currentSchemeId: 'windows-98',
    }
    latestDraftRef.current = next
    setDraft(next)
  }

  const isDerived = (key: string): boolean => {
    if (draft.linkElements && (BUTTON_FACE_DERIVED_KEYS as readonly string[]).includes(key)) {
      return true
    }
    if (!draft.titlebarGradients && (TITLEBAR_DERIVED_KEYS as readonly string[]).includes(key)) {
      return true
    }
    return false
  }

  return {
    allColors: deriveAllColors(draft),
    linkElements: draft.linkElements,
    titlebarGradients: draft.titlebarGradients,
    currentSchemeId: draft.currentSchemeId,
    setColor,
    setLinkElements,
    setTitlebarGradients,
    loadFromThemeFile,
    loadBuiltInScheme,
    resetToDefaults,
    isDerived,
  }
}
