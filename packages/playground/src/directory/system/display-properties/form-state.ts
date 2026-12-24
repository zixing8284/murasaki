import type { ThemeId } from '@murasaki-io/react98'
import type { CrtTuningSettings } from '../../../hooks/use-crt-tuning'
import type { SystemThemeColors } from '../../../lib/desktop-themes'
import type { WallpaperSettings } from '../../../lib/wallpapers'

export type AppearanceSelection
  = | { kind: 'built-in', themeId: ThemeId }
    | { kind: 'custom', colors: SystemThemeColors, label: string }

export interface LivePreviewBaselines {
  crtEnabled: boolean | null
  crtTuning: CrtTuningSettings | null
  monitorFrame: boolean | null
  fillScreen: boolean | null
  gradientEnabled: boolean | null
}

export interface DisplayFormState {
  draftAppearance: AppearanceSelection | null
  draftWallpaper: WallpaperSettings | null
  draftDesktopBgColor: string | null
  draftDesktopBgColorOriginal: string | null
  draftIconLabelBgColor: string | null
  draftIconLabelBgColorOriginal: string | null
  baselines: LivePreviewBaselines
}

export const INITIAL_DISPLAY_FORM_STATE: DisplayFormState = {
  draftAppearance: null,
  draftWallpaper: null,
  draftDesktopBgColor: null,
  draftDesktopBgColorOriginal: null,
  draftIconLabelBgColor: null,
  draftIconLabelBgColorOriginal: null,
  baselines: {
    crtEnabled: null,
    crtTuning: null,
    monitorFrame: null,
    fillScreen: null,
    gradientEnabled: null,
  },
}

export type DisplayFormAction
  = | { type: 'SET_DRAFT_APPEARANCE', value: AppearanceSelection | null }
    | { type: 'SET_DRAFT_WALLPAPER', value: WallpaperSettings | null }
    | { type: 'SET_DRAFT_DESKTOP_BG_COLOR', value: string, originalCurrent: string }
    | { type: 'REVERT_DRAFT_DESKTOP_BG_COLOR', revertTo: string }
    | { type: 'SET_DRAFT_ICON_LABEL_BG_COLOR', value: string, originalCurrent: string }
    | { type: 'REVERT_DRAFT_ICON_LABEL_BG_COLOR', revertTo: string }
    | { type: 'CAPTURE_CRT_ENABLED_BASELINE', value: boolean }
    | { type: 'CAPTURE_CRT_TUNING_BASELINE', value: CrtTuningSettings }
    | { type: 'CAPTURE_MONITOR_FRAME_BASELINE', value: boolean }
    | { type: 'CAPTURE_FILL_SCREEN_BASELINE', value: boolean }
    | { type: 'CAPTURE_GRADIENT_ENABLED_BASELINE', value: boolean }
    | { type: 'CLEAR_ALL_DRAFTS' }
    | { type: 'COMMIT_ALL' }

export function displayFormReducer(state: DisplayFormState, action: DisplayFormAction): DisplayFormState {
  switch (action.type) {
    case 'SET_DRAFT_APPEARANCE':
      return { ...state, draftAppearance: action.value }
    case 'SET_DRAFT_WALLPAPER':
      return { ...state, draftWallpaper: action.value }
    case 'SET_DRAFT_DESKTOP_BG_COLOR':
      return {
        ...state,
        draftDesktopBgColor: action.value,
        draftDesktopBgColorOriginal: state.draftDesktopBgColorOriginal ?? action.originalCurrent,
      }
    case 'REVERT_DRAFT_DESKTOP_BG_COLOR': {
      const matchesOriginal = state.draftDesktopBgColorOriginal !== null
        && action.revertTo.toLowerCase() === state.draftDesktopBgColorOriginal.toLowerCase()
      return {
        ...state,
        draftDesktopBgColor: matchesOriginal ? null : action.revertTo,
        draftDesktopBgColorOriginal: matchesOriginal ? null : state.draftDesktopBgColorOriginal,
      }
    }
    case 'SET_DRAFT_ICON_LABEL_BG_COLOR':
      return {
        ...state,
        draftIconLabelBgColor: action.value,
        draftIconLabelBgColorOriginal: state.draftIconLabelBgColorOriginal ?? action.originalCurrent,
      }
    case 'REVERT_DRAFT_ICON_LABEL_BG_COLOR': {
      const matchesOriginal = state.draftIconLabelBgColorOriginal !== null
        && action.revertTo.toLowerCase() === state.draftIconLabelBgColorOriginal.toLowerCase()
      return {
        ...state,
        draftIconLabelBgColor: matchesOriginal ? null : action.revertTo,
        draftIconLabelBgColorOriginal: matchesOriginal ? null : state.draftIconLabelBgColorOriginal,
      }
    }
    case 'CAPTURE_CRT_ENABLED_BASELINE':
      return state.baselines.crtEnabled !== null
        ? state
        : {
            ...state,
            baselines: { ...state.baselines, crtEnabled: action.value },
          }
    case 'CAPTURE_CRT_TUNING_BASELINE':
      return state.baselines.crtTuning !== null
        ? state
        : {
            ...state,
            baselines: { ...state.baselines, crtTuning: action.value },
          }
    case 'CAPTURE_MONITOR_FRAME_BASELINE':
      return state.baselines.monitorFrame !== null
        ? state
        : {
            ...state,
            baselines: { ...state.baselines, monitorFrame: action.value },
          }
    case 'CAPTURE_FILL_SCREEN_BASELINE':
      return state.baselines.fillScreen !== null
        ? state
        : {
            ...state,
            baselines: { ...state.baselines, fillScreen: action.value },
          }
    case 'CAPTURE_GRADIENT_ENABLED_BASELINE':
      return state.baselines.gradientEnabled !== null
        ? state
        : {
            ...state,
            baselines: { ...state.baselines, gradientEnabled: action.value },
          }
    case 'CLEAR_ALL_DRAFTS':
    case 'COMMIT_ALL':
      return INITIAL_DISPLAY_FORM_STATE
  }
}
