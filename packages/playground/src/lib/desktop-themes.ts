import type { ThemeId } from '@murasaki-io/react98'
import type { CSSProperties } from 'react'
import type { CursorSchemeId } from './cursor-scheme'
import type { IconAsset } from './icons'
import type { WallpaperMode } from './wallpapers'
import { themeIds } from '@murasaki-io/react98'
import { DEFAULT_CURSOR_SCHEME_ID, isCursorSchemeId } from './cursor-scheme'
import { ICON } from './icons'
import { PLAYGROUND_STORAGE_KEYS } from './persistence/schema'
import { readJsonStorageItem } from './persistence/storage'
import { getWallpaperEntry, WALLPAPERS } from './wallpapers'

export interface SystemThemeColors {
  buttonAlternateFace: string
  buttonDkShadow: string
  buttonFace: string
  buttonHilight: string
  buttonLight: string
  buttonShadow: string
  buttonText: string
  activeBorder: string
  appWorkspace: string
  desktopText: string
  inactiveBorder: string
  scrollbar: string
  window: string
  windowFrame: string
  windowText: string
  activeTitle: string
  gradientActiveTitle: string
  gradientInactiveTitle: string
  inactiveTitle: string
  inactiveTitleText: string
  titleText: string
  menu: string
  menuBar: string
  menuHilight: string
  menuText: string
  grayText: string
  hilight: string
  hilightText: string
  hotTrackingColor: string
  infoText: string
  infoWindow: string
  background: string
}

export const DEFAULT_SYSTEM_THEME_COLORS: SystemThemeColors = {
  buttonAlternateFace: '#b4b4b4',
  buttonDkShadow: '#0a0a0a',
  buttonFace: '#d4d0c8',
  buttonHilight: '#ffffff',
  buttonLight: '#dfdfdf',
  buttonShadow: '#808080',
  buttonText: '#000000',
  activeBorder: '#c0c0c0',
  appWorkspace: '#808080',
  desktopText: '#ffffff',
  inactiveBorder: '#c0c0c0',
  scrollbar: '#d4d0c8',
  window: '#ffffff',
  windowFrame: '#0a0a0a',
  windowText: '#000000',
  activeTitle: '#000080',
  gradientActiveTitle: '#1084d0',
  gradientInactiveTitle: '#b5b5b5',
  inactiveTitle: '#808080',
  inactiveTitleText: '#d4d0c8',
  titleText: '#ffffff',
  menu: '#d4d0c8',
  menuBar: '#d4d0c8',
  menuHilight: '#000080',
  menuText: '#000000',
  grayText: '#808080',
  hilight: '#000080',
  hilightText: '#ffffff',
  hotTrackingColor: '#0000ff',
  infoText: '#000000',
  infoWindow: '#ffffe1',
  background: '#008080',
}

export const BUILT_IN_APPEARANCE_SCHEME_COLORS: Record<ThemeId, SystemThemeColors> = {
  'windows-98': { ...DEFAULT_SYSTEM_THEME_COLORS },
  'windows-standard': { ...DEFAULT_SYSTEM_THEME_COLORS },
  'windows-95': {
    buttonAlternateFace: '#c0c0c0',
    buttonDkShadow: '#000000',
    buttonFace: '#c0c0c0',
    buttonHilight: '#ffffff',
    buttonLight: '#dfdfdf',
    buttonShadow: '#808080',
    buttonText: '#000000',
    activeBorder: '#c0c0c0',
    appWorkspace: '#808080',
    desktopText: '#ffffff',
    inactiveBorder: '#c0c0c0',
    scrollbar: '#c0c0c0',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#000080',
    gradientActiveTitle: '#000080',
    gradientInactiveTitle: '#808080',
    inactiveTitle: '#808080',
    inactiveTitleText: '#c0c0c0',
    titleText: '#ffffff',
    menu: '#c0c0c0',
    menuBar: '#c0c0c0',
    menuHilight: '#000080',
    menuText: '#000000',
    grayText: '#808080',
    hilight: '#000080',
    hilightText: '#ffffff',
    hotTrackingColor: '#000080',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#008080',
  },
  'rainy-day': {
    buttonAlternateFace: '#b8b4a0',
    buttonDkShadow: '#0a0a0a',
    buttonFace: '#b8b4a0',
    buttonHilight: '#ffffff',
    buttonLight: '#d0cdb8',
    buttonShadow: '#808070',
    buttonText: '#000000',
    activeBorder: '#b8b4a0',
    appWorkspace: '#808070',
    desktopText: '#ffffff',
    inactiveBorder: '#b8b4a0',
    scrollbar: '#b8b4a0',
    window: '#ffffff',
    windowFrame: '#0a0a0a',
    windowText: '#000000',
    activeTitle: '#7b8f9e',
    gradientActiveTitle: '#b0bec8',
    gradientInactiveTitle: '#bec0b4',
    inactiveTitle: '#a0a898',
    inactiveTitleText: '#b8b4a0',
    titleText: '#ffffff',
    menu: '#b8b4a0',
    menuBar: '#b8b4a0',
    menuHilight: '#7b8f9e',
    menuText: '#000000',
    grayText: '#808070',
    hilight: '#7b8f9e',
    hilightText: '#ffffff',
    hotTrackingColor: '#0000ff',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#808080',
  },
  'rose': {
    buttonAlternateFace: '#d4b8bc',
    buttonDkShadow: '#0a0a0a',
    buttonFace: '#d4b8bc',
    buttonHilight: '#ffffff',
    buttonLight: '#e8d0d4',
    buttonShadow: '#9c7878',
    buttonText: '#000000',
    activeBorder: '#d4b8bc',
    appWorkspace: '#9c7878',
    desktopText: '#ffffff',
    inactiveBorder: '#d4b8bc',
    scrollbar: '#d4b8bc',
    window: '#ffffff',
    windowFrame: '#0a0a0a',
    windowText: '#000000',
    activeTitle: '#9c6070',
    gradientActiveTitle: '#d4a0a8',
    gradientInactiveTitle: '#d4b8bc',
    inactiveTitle: '#c0a0a8',
    inactiveTitleText: '#d4b8bc',
    titleText: '#ffffff',
    menu: '#d4b8bc',
    menuBar: '#d4b8bc',
    menuHilight: '#9c6070',
    menuText: '#000000',
    grayText: '#9c7878',
    hilight: '#9c6070',
    hilightText: '#ffffff',
    hotTrackingColor: '#0000ff',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#9c6070',
  },
  'slate': {
    buttonAlternateFace: '#a8b0b8',
    buttonDkShadow: '#0a0a0a',
    buttonFace: '#a8b0b8',
    buttonHilight: '#ffffff',
    buttonLight: '#c8d0d8',
    buttonShadow: '#708090',
    buttonText: '#000000',
    activeBorder: '#a8b0b8',
    appWorkspace: '#708090',
    desktopText: '#ffffff',
    inactiveBorder: '#a8b0b8',
    scrollbar: '#a8b0b8',
    window: '#ffffff',
    windowFrame: '#0a0a0a',
    windowText: '#000000',
    activeTitle: '#708090',
    gradientActiveTitle: '#9aaab8',
    gradientInactiveTitle: '#b0b8bc',
    inactiveTitle: '#909898',
    inactiveTitleText: '#a8b0b8',
    titleText: '#ffffff',
    menu: '#a8b0b8',
    menuBar: '#a8b0b8',
    menuHilight: '#708090',
    menuText: '#000000',
    grayText: '#708090',
    hilight: '#708090',
    hilightText: '#ffffff',
    hotTrackingColor: '#0000ff',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#405060',
  },
  'spruce': {
    buttonAlternateFace: '#a0b8a0',
    buttonDkShadow: '#0a0a0a',
    buttonFace: '#a0b8a0',
    buttonHilight: '#ffffff',
    buttonLight: '#c0d4c0',
    buttonShadow: '#608060',
    buttonText: '#000000',
    activeBorder: '#a0b8a0',
    appWorkspace: '#608060',
    desktopText: '#ffffff',
    inactiveBorder: '#a0b8a0',
    scrollbar: '#a0b8a0',
    window: '#ffffff',
    windowFrame: '#0a0a0a',
    windowText: '#000000',
    activeTitle: '#3a6645',
    gradientActiveTitle: '#7aaa82',
    gradientInactiveTitle: '#9ab89e',
    inactiveTitle: '#6a8870',
    inactiveTitleText: '#a0b8a0',
    titleText: '#ffffff',
    menu: '#a0b8a0',
    menuBar: '#a0b8a0',
    menuHilight: '#3a6645',
    menuText: '#000000',
    grayText: '#608060',
    hilight: '#3a6645',
    hilightText: '#ffffff',
    hotTrackingColor: '#0000ff',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#2a5030',
  },
  'desert': {
    buttonAlternateFace: '#c0b080',
    buttonDkShadow: '#0a0a0a',
    buttonFace: '#c0b080',
    buttonHilight: '#ffffff',
    buttonLight: '#e0d8b8',
    buttonShadow: '#808080',
    buttonText: '#000000',
    activeBorder: '#c0c0c0',
    appWorkspace: '#808080',
    desktopText: '#ffffff',
    inactiveBorder: '#c0c0c0',
    scrollbar: '#c0b080',
    window: '#ffffff',
    windowFrame: '#0a0a0a',
    windowText: '#000000',
    activeTitle: '#008080',
    gradientActiveTitle: '#c0b080',
    gradientInactiveTitle: '#b5b5b5',
    inactiveTitle: '#808080',
    inactiveTitleText: '#c0b080',
    titleText: '#ffffff',
    menu: '#c0b080',
    menuBar: '#c0b080',
    menuHilight: '#008080',
    menuText: '#000000',
    grayText: '#808080',
    hilight: '#008080',
    hilightText: '#ffffff',
    hotTrackingColor: '#0000ff',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#5f9ea0',
  },
  'brick': {
    buttonAlternateFace: '#c2bfa5',
    buttonDkShadow: '#000000',
    buttonFace: '#c2bfa5',
    buttonHilight: '#e1e0d2',
    buttonLight: '#c2bfa5',
    buttonShadow: '#8d8961',
    buttonText: '#000000',
    activeBorder: '#c2bfa5',
    appWorkspace: '#8d8961',
    desktopText: '#ffffff',
    inactiveBorder: '#c2bfa5',
    scrollbar: '#c2bfa5',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#800000',
    gradientActiveTitle: '#800000',
    gradientInactiveTitle: '#8d8961',
    inactiveTitle: '#8d8961',
    inactiveTitleText: '#e1e0d2',
    titleText: '#e1e0d2',
    menu: '#c2bfa5',
    menuBar: '#c2bfa5',
    menuHilight: '#8d8961',
    menuText: '#000000',
    grayText: '#8d8961',
    hilight: '#8d8961',
    hilightText: '#ffffff',
    hotTrackingColor: '#8d8961',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#420000',
  },
  'eggplant': {
    buttonAlternateFace: '#90b0a8',
    buttonDkShadow: '#000000',
    buttonFace: '#90b0a8',
    buttonHilight: '#c8d8d8',
    buttonLight: '#90b0a8',
    buttonShadow: '#588078',
    buttonText: '#000000',
    activeBorder: '#90b0a8',
    appWorkspace: '#588078',
    desktopText: '#ffffff',
    inactiveBorder: '#90b0a8',
    scrollbar: '#90b0a8',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#588078',
    gradientActiveTitle: '#588078',
    gradientInactiveTitle: '#90b0a8',
    inactiveTitle: '#90b0a8',
    inactiveTitleText: '#588078',
    titleText: '#ffffff',
    menu: '#90b0a8',
    menuBar: '#90b0a8',
    menuHilight: '#387470',
    menuText: '#000000',
    grayText: '#588078',
    hilight: '#387470',
    hilightText: '#ffffff',
    hotTrackingColor: '#387470',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#400040',
  },
  'lilac': {
    buttonAlternateFace: '#aea8d9',
    buttonDkShadow: '#000000',
    buttonFace: '#aea8d9',
    buttonHilight: '#d8d5ec',
    buttonLight: '#aea8d9',
    buttonShadow: '#5a4eb1',
    buttonText: '#000000',
    activeBorder: '#aea8d9',
    appWorkspace: '#5a4eb1',
    desktopText: '#ffffff',
    inactiveBorder: '#aea8d9',
    scrollbar: '#aea8d9',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#5a4eb1',
    gradientActiveTitle: '#5a4eb1',
    gradientInactiveTitle: '#808080',
    inactiveTitle: '#808080',
    inactiveTitleText: '#ffffff',
    titleText: '#ffffff',
    menu: '#aea8d9',
    menuBar: '#aea8d9',
    menuHilight: '#7830d0',
    menuText: '#000000',
    grayText: '#5a4eb1',
    hilight: '#7830d0',
    hilightText: '#ffffff',
    hotTrackingColor: '#7830d0',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#000000',
  },
  'maple': {
    buttonAlternateFace: '#e0cc98',
    buttonDkShadow: '#000000',
    buttonFace: '#e0cc98',
    buttonHilight: '#f0e8d0',
    buttonLight: '#e0cc98',
    buttonShadow: '#c09c38',
    buttonText: '#000000',
    activeBorder: '#e0cc98',
    appWorkspace: '#c09c38',
    desktopText: '#ffffff',
    inactiveBorder: '#e0cc98',
    scrollbar: '#e0cc98',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#800000',
    gradientActiveTitle: '#800000',
    gradientInactiveTitle: '#a0a0a4',
    inactiveTitle: '#a0a0a4',
    inactiveTitleText: '#f0ecd8',
    titleText: '#ffffff',
    menu: '#e0cc98',
    menuBar: '#e0cc98',
    menuHilight: '#c8a848',
    menuText: '#000000',
    grayText: '#c09c38',
    hilight: '#c8a848',
    hilightText: '#000000',
    hotTrackingColor: '#c8a848',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#000000',
  },
  'marine': {
    buttonAlternateFace: '#88c0b8',
    buttonDkShadow: '#000000',
    buttonFace: '#88c0b8',
    buttonHilight: '#c4dfdb',
    buttonLight: '#88c0b8',
    buttonShadow: '#4b8d84',
    buttonText: '#000000',
    activeBorder: '#88c0b8',
    appWorkspace: '#4b8d84',
    desktopText: '#ffffff',
    inactiveBorder: '#88c0b8',
    scrollbar: '#88c0b8',
    window: '#c8e0d8',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#000080',
    gradientActiveTitle: '#000080',
    gradientInactiveTitle: '#4b8d84',
    inactiveTitle: '#4b8d84',
    inactiveTitleText: '#d0ccd0',
    titleText: '#ffffff',
    menu: '#88c0b8',
    menuBar: '#88c0b8',
    menuHilight: '#006cc8',
    menuText: '#000000',
    grayText: '#4b8d84',
    hilight: '#006cc8',
    hilightText: '#ffffff',
    hotTrackingColor: '#006cc8',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#2c4e47',
  },
  'plum': {
    buttonAlternateFace: '#a89890',
    buttonDkShadow: '#000000',
    buttonFace: '#a89890',
    buttonHilight: '#d8d0c8',
    buttonLight: '#a89890',
    buttonShadow: '#786058',
    buttonText: '#000000',
    activeBorder: '#a89890',
    appWorkspace: '#786058',
    desktopText: '#ffffff',
    inactiveBorder: '#a89890',
    scrollbar: '#a89890',
    window: '#d8d0c8',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#484060',
    gradientActiveTitle: '#484060',
    gradientInactiveTitle: '#786058',
    inactiveTitle: '#786058',
    inactiveTitleText: '#d0c8c0',
    titleText: '#f8f0f8',
    menu: '#a89890',
    menuBar: '#a89890',
    menuHilight: '#284848',
    menuText: '#000000',
    grayText: '#786058',
    hilight: '#284848',
    hilightText: '#d8d0c8',
    hotTrackingColor: '#284848',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#402840',
  },
  'pumpkin': {
    buttonAlternateFace: '#f0d4a0',
    buttonDkShadow: '#000000',
    buttonFace: '#f0d4a0',
    buttonHilight: '#f8eacf',
    buttonLight: '#f0d4a0',
    buttonShadow: '#de9f2c',
    buttonText: '#000000',
    activeBorder: '#f0d4a0',
    appWorkspace: '#de9f2c',
    desktopText: '#ffffff',
    inactiveBorder: '#f0d4a0',
    scrollbar: '#f0d4a0',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#daa22d',
    gradientActiveTitle: '#daa22d',
    gradientInactiveTitle: '#a0a0a4',
    inactiveTitle: '#a0a0a4',
    inactiveTitleText: '#f5eacf',
    titleText: '#ffffff',
    menu: '#f0d4a0',
    menuBar: '#f0d4a0',
    menuHilight: '#b88850',
    menuText: '#000000',
    grayText: '#de9f2c',
    hilight: '#b88850',
    hilightText: '#ffffff',
    hotTrackingColor: '#b88850',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#420042',
  },
  'red-white-and-blue': {
    buttonAlternateFace: '#c0c0c0',
    buttonDkShadow: '#000000',
    buttonFace: '#c0c0c0',
    buttonHilight: '#ffffff',
    buttonLight: '#c0c0c0',
    buttonShadow: '#808080',
    buttonText: '#000000',
    activeBorder: '#c0c0c0',
    appWorkspace: '#808080',
    desktopText: '#ffffff',
    inactiveBorder: '#c0c0c0',
    scrollbar: '#c0c0c0',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#800000',
    gradientActiveTitle: '#800000',
    gradientInactiveTitle: '#808080',
    inactiveTitle: '#808080',
    inactiveTitleText: '#c0c0c0',
    titleText: '#ffffff',
    menu: '#c0c0c0',
    menuBar: '#c0c0c0',
    menuHilight: '#800000',
    menuText: '#000000',
    grayText: '#808080',
    hilight: '#800000',
    hilightText: '#ffffff',
    hotTrackingColor: '#800000',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#000042',
  },
  'storm': {
    buttonAlternateFace: '#c0c0c0',
    buttonDkShadow: '#000000',
    buttonFace: '#c0c0c0',
    buttonHilight: '#ffffff',
    buttonLight: '#c0c0c0',
    buttonShadow: '#808080',
    buttonText: '#000000',
    activeBorder: '#c0c0c0',
    appWorkspace: '#808080',
    desktopText: '#ffffff',
    inactiveBorder: '#c0c0c0',
    scrollbar: '#c0c0c0',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#800080',
    gradientActiveTitle: '#800080',
    gradientInactiveTitle: '#808080',
    inactiveTitle: '#808080',
    inactiveTitleText: '#c0c0c0',
    titleText: '#ffffff',
    menu: '#c0c0c0',
    menuBar: '#c0c0c0',
    menuHilight: '#800080',
    menuText: '#000000',
    grayText: '#808080',
    hilight: '#800080',
    hilightText: '#ffffff',
    hotTrackingColor: '#800080',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#000000',
  },
  'teal': {
    buttonAlternateFace: '#c0c0c0',
    buttonDkShadow: '#000000',
    buttonFace: '#c0c0c0',
    buttonHilight: '#ffffff',
    buttonLight: '#c0c0c0',
    buttonShadow: '#808080',
    buttonText: '#000000',
    activeBorder: '#c0c0c0',
    appWorkspace: '#808080',
    desktopText: '#ffffff',
    inactiveBorder: '#c0c0c0',
    scrollbar: '#c0c0c0',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#008080',
    gradientActiveTitle: '#008080',
    gradientInactiveTitle: '#808080',
    inactiveTitle: '#808080',
    inactiveTitleText: '#fffbf0',
    titleText: '#ffffff',
    menu: '#c0c0c0',
    menuBar: '#c0c0c0',
    menuHilight: '#008080',
    menuText: '#000000',
    grayText: '#808080',
    hilight: '#008080',
    hilightText: '#ffffff',
    hotTrackingColor: '#008080',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#004040',
  },
  'wheat': {
    buttonAlternateFace: '#e0e0a0',
    buttonDkShadow: '#000000',
    buttonFace: '#e0e0a0',
    buttonHilight: '#f0f0d0',
    buttonLight: '#e0e0a0',
    buttonShadow: '#c0c03f',
    buttonText: '#000000',
    activeBorder: '#e0e0a0',
    appWorkspace: '#c0c03f',
    desktopText: '#ffffff',
    inactiveBorder: '#e0e0a0',
    scrollbar: '#e0e0a0',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#808000',
    gradientActiveTitle: '#808000',
    gradientInactiveTitle: '#bdbd40',
    inactiveTitle: '#bdbd40',
    inactiveTitleText: '#e8e6d5',
    titleText: '#ffffff',
    menu: '#e0e0a0',
    menuBar: '#e0e0a0',
    menuHilight: '#808000',
    menuText: '#000000',
    grayText: '#c0c03f',
    hilight: '#808000',
    hilightText: '#ffffff',
    hotTrackingColor: '#808000',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#00401d',
  },
}

const COLOR_CSS_VAR_MAP: Record<keyof SystemThemeColors, string> = {
  buttonAlternateFace: '--button-alternate-face',
  buttonDkShadow: '--button-dk-shadow',
  buttonFace: '--button-face',
  buttonHilight: '--button-hilight',
  buttonLight: '--button-light',
  buttonShadow: '--button-shadow',
  buttonText: '--button-text',
  activeBorder: '--active-border',
  appWorkspace: '--app-workspace',
  desktopText: '--desktop-text',
  inactiveBorder: '--inactive-border',
  scrollbar: '--scrollbar',
  window: '--window',
  windowFrame: '--window-frame',
  windowText: '--window-text',
  activeTitle: '--active-title',
  gradientActiveTitle: '--gradient-active-title',
  gradientInactiveTitle: '--gradient-inactive-title',
  inactiveTitle: '--inactive-title',
  inactiveTitleText: '--inactive-title-text',
  titleText: '--title-text',
  menu: '--menu',
  menuBar: '--menu-bar',
  menuHilight: '--menu-hilight',
  menuText: '--menu-text',
  grayText: '--gray-text',
  hilight: '--hilight',
  hilightText: '--hilight-text',
  hotTrackingColor: '--hot-tracking-color',
  infoText: '--info-text',
  infoWindow: '--info-window',
  background: '--background',
}

export const CUSTOM_THEME_CSS_VARS: readonly string[] = Object.values(COLOR_CSS_VAR_MAP)

export function systemThemeColorsToCssVars(colors: SystemThemeColors): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const [key, cssVar] of Object.entries(COLOR_CSS_VAR_MAP) as [keyof SystemThemeColors, string][]) {
    vars[cssVar] = colors[key]
  }
  return vars
}

export function systemThemeColorsToStyle(
  colors: SystemThemeColors,
  options?: { gradientTitlebar?: boolean },
): CSSProperties {
  const vars = systemThemeColorsToCssVars(colors)
  if (options?.gradientTitlebar === false) {
    vars['--gradient-active-title'] = colors.activeTitle
    vars['--gradient-inactive-title'] = colors.inactiveTitle
  }
  return vars as CSSProperties
}

export function applyCustomSystemColorsToDocument(colors: SystemThemeColors | null): void {
  if (typeof document === 'undefined')
    return
  const style = document.documentElement.style
  if (!colors) {
    for (const cssVar of CUSTOM_THEME_CSS_VARS) {
      style.removeProperty(cssVar)
    }
    return
  }
  const vars = systemThemeColorsToCssVars(colors)
  for (const [cssVar, value] of Object.entries(vars)) {
    style.setProperty(cssVar, value)
  }
}

export function readStoredCustomSystemColors(): SystemThemeColors | null {
  return readJsonStorageItem('local', PLAYGROUND_STORAGE_KEYS.customSystemColors, parseStoredSystemThemeColors)
}

export function applyStoredCustomSystemColors(): void {
  applyCustomSystemColorsToDocument(readStoredCustomSystemColors())
}

const HEX6_PATTERN = /^#[0-9a-f]{6}$/i
const HEX3_PATTERN = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i
const RGB_FN_PATTERN = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*[\d.]+)?\s*\)$/i
const RGB_SPACE_PATTERN = /^(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})$/

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)))
}

function rgbToHex(red: number, green: number, blue: number): string {
  const toPart = (n: number): string => clampByte(n).toString(16).padStart(2, '0')
  return `#${toPart(red)}${toPart(green)}${toPart(blue)}`
}

export function parseColorToHex(raw: string): string | null {
  const trimmed = raw.trim()
  if (HEX6_PATTERN.test(trimmed))
    return trimmed.toLowerCase()
  const hex3 = HEX3_PATTERN.exec(trimmed)
  if (hex3)
    return `#${hex3[1]}${hex3[1]}${hex3[2]}${hex3[2]}${hex3[3]}${hex3[3]}`.toLowerCase()
  const rgbFn = RGB_FN_PATTERN.exec(trimmed)
  if (rgbFn)
    return rgbToHex(Number(rgbFn[1]), Number(rgbFn[2]), Number(rgbFn[3]))
  const rgbSpace = RGB_SPACE_PATTERN.exec(trimmed)
  if (rgbSpace)
    return rgbToHex(Number(rgbSpace[1]), Number(rgbSpace[2]), Number(rgbSpace[3]))
  return null
}

const SYSTEM_COLOR_KEYS = Object.keys(COLOR_CSS_VAR_MAP) as (keyof SystemThemeColors)[]

export function parseStoredSystemThemeColors(value: unknown): SystemThemeColors | null {
  if (!value || typeof value !== 'object')
    return null
  const record = value as Record<string, unknown>
  const parsed = { ...DEFAULT_SYSTEM_THEME_COLORS }
  let validCount = 0
  for (const key of SYSTEM_COLOR_KEYS) {
    const raw = record[key]
    if (typeof raw === 'string') {
      const hex = parseColorToHex(raw)
      if (hex) {
        parsed[key] = hex
        validCount += 1
      }
    }
  }
  return validCount >= 10
    ? parsed
    : null
}

export function getContrastTextColor(hexColor: string): '#000000' | '#ffffff' {
  const normalized = parseColorToHex(hexColor) ?? '#008080'
  const linear = (offset: number): number => {
    const channel = Number.parseInt(normalized.slice(offset, offset + 2), 16) / 255
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  }
  const luminance = 0.2126 * linear(1) + 0.7152 * linear(3) + 0.0722 * linear(5)
  return luminance > Math.sqrt(0.0525) - 0.05
    ? '#000000'
    : '#ffffff'
}

export const DESKTOP_ICON_SCHEME_IDS = [
  'default',
  'windows-98',
  '60s-usa',
  'baseball',
  'dangerous-creatures',
  'inside-your-computer',
  'jungle',
  'leonardo-da-vinci',
  'more-windows',
  'mystery',
  'nature',
  'science',
  'space',
  'sports',
  'the-golden-era',
  'travel',
  'underwater',
] as const

export type DesktopIconSchemeId = typeof DESKTOP_ICON_SCHEME_IDS[number]

export function isDesktopIconSchemeId(value: unknown): value is DesktopIconSchemeId {
  return typeof value === 'string' && (DESKTOP_ICON_SCHEME_IDS as readonly string[]).includes(value)
}

export interface DesktopIconAssets {
  myComputer: IconAsset
  networkNeighborhood: IconAsset
  recycleBinEmpty: IconAsset
  recycleBinFull: IconAsset
}

export const DEFAULT_DESKTOP_ICON_ASSETS: DesktopIconAssets = {
  myComputer: ICON.myComputer,
  networkNeighborhood: ICON.networkNeighborhood,
  recycleBinEmpty: ICON.recycleBin,
  recycleBinFull: ICON.recycleBinFull,
}

function themeIconSet(schemeId: Exclude<DesktopIconSchemeId, 'default'>): DesktopIconAssets {
  const base = `/icons/theme-icons/${schemeId}`
  return {
    myComputer: {
      sm: `${base}/my-computer-16.png`,
      lg: `${base}/my-computer-32.png`,
    },
    networkNeighborhood: {
      sm: `${base}/network-neighborhood-16.png`,
      lg: `${base}/network-neighborhood-32.png`,
    },
    recycleBinEmpty: {
      sm: `${base}/recycle-bin-empty-16.png`,
      lg: `${base}/recycle-bin-empty-32.png`,
    },
    recycleBinFull: {
      sm: `${base}/recycle-bin-full-16.png`,
      lg: `${base}/recycle-bin-full-32.png`,
    },
  }
}

export function getDesktopIconAssets(
  schemeId: DesktopIconSchemeId,
  customIcons?: Partial<DesktopIconAssets> | null,
): DesktopIconAssets {
  const builtIn = schemeId === 'default'
    ? DEFAULT_DESKTOP_ICON_ASSETS
    : themeIconSet(schemeId)
  if (!customIcons)
    return builtIn
  return {
    myComputer: customIcons.myComputer ?? builtIn.myComputer,
    networkNeighborhood: customIcons.networkNeighborhood ?? builtIn.networkNeighborhood,
    recycleBinEmpty: customIcons.recycleBinEmpty ?? builtIn.recycleBinEmpty,
    recycleBinFull: customIcons.recycleBinFull ?? builtIn.recycleBinFull,
  }
}

export function resolveThemedVfsIcon(
  nodePath: string,
  fallbackIcon: string,
  size: 'sm' | 'lg',
  iconAssets: DesktopIconAssets,
  binHasItems: boolean,
): string {
  if (nodePath === 'Desktop/My Computer')
    return iconAssets.myComputer[size]
  if (nodePath === 'Desktop/Network Neighborhood')
    return iconAssets.networkNeighborhood[size]
  if (nodePath === 'Desktop/Recycle Bin')
    return binHasItems ? iconAssets.recycleBinFull[size] : iconAssets.recycleBinEmpty[size]
  return fallbackIcon
}

function isIconAsset(value: unknown): value is IconAsset {
  if (!value || typeof value !== 'object')
    return false
  const candidate = value as Partial<IconAsset>
  return typeof candidate.sm === 'string' && typeof candidate.lg === 'string'
}

export function parseStoredCustomDesktopIcons(value: unknown): Partial<DesktopIconAssets> | null {
  if (!value || typeof value !== 'object')
    return null
  const record = value as Partial<DesktopIconAssets>
  const result: Partial<DesktopIconAssets> = {}
  if (isIconAsset(record.myComputer))
    result.myComputer = record.myComputer
  if (isIconAsset(record.networkNeighborhood))
    result.networkNeighborhood = record.networkNeighborhood
  if (isIconAsset(record.recycleBinEmpty))
    result.recycleBinEmpty = record.recycleBinEmpty
  if (isIconAsset(record.recycleBinFull))
    result.recycleBinFull = record.recycleBinFull
  return Object.keys(result).length > 0
    ? result
    : null
}

export interface DesktopThemeApplyFlags {
  screenSaver: boolean
  soundEvents: boolean
  mousePointers: boolean
  desktopWallpaper: boolean
  icons: boolean
  colors: boolean
  fontNamesAndStyles: boolean
  fontAndWindowSizes: boolean
}

export const DEFAULT_THEME_APPLY_FLAGS: DesktopThemeApplyFlags = {
  screenSaver: true,
  soundEvents: true,
  mousePointers: true,
  desktopWallpaper: true,
  icons: true,
  colors: true,
  fontNamesAndStyles: true,
  fontAndWindowSizes: true,
}

export interface SettingsCheckboxDef {
  key: keyof DesktopThemeApplyFlags
  label: string
  mnemonicIndex: number
}

export const SETTINGS_CHECKBOX_DEFS: readonly SettingsCheckboxDef[] = [
  { key: 'screenSaver', label: 'Screen saver', mnemonicIndex: 0 },
  { key: 'soundEvents', label: 'Sound events', mnemonicIndex: 0 },
  { key: 'mousePointers', label: 'Mouse pointers', mnemonicIndex: 0 },
  { key: 'desktopWallpaper', label: 'Desktop wallpaper', mnemonicIndex: 8 },
  { key: 'icons', label: 'Icons', mnemonicIndex: 0 },
  { key: 'colors', label: 'Colors', mnemonicIndex: 0 },
  { key: 'fontNamesAndStyles', label: 'Font names and styles', mnemonicIndex: 0 },
  { key: 'fontAndWindowSizes', label: 'Font and window sizes', mnemonicIndex: 16 },
]

export interface DesktopThemeDefinition {
  id: string
  name: string
  builtIn: boolean
  colors: SystemThemeColors
  baseColorSchemeId?: ThemeId
  wallpaperId: string
  wallpaperMode: WallpaperMode
  wallpaperSrc: string | null
  desktopBgColor: string
  desktopIconSchemeId: DesktopIconSchemeId
  customIcons?: Partial<DesktopIconAssets> | null
  cursorSchemeId?: CursorSchemeId
  hasScreenSaver?: boolean
  hasSounds?: boolean
}

export const CURRENT_WINDOWS_SETTINGS_ID = 'current-settings'
export const LOAD_THEME_ID = 'load-theme'

const WIN98_DESKTOP_THEME_COLORS: Record<Exclude<DesktopIconSchemeId, 'default'>, SystemThemeColors> = {
  'windows-98': {
    buttonAlternateFace: '#b4c3dc',
    buttonDkShadow: '#000000',
    buttonFace: '#b4c3dc',
    buttonHilight: '#dae1ed',
    buttonLight: '#b4c3dc',
    buttonShadow: '#587ab1',
    buttonText: '#000000',
    activeBorder: '#b4c3dc',
    appWorkspace: '#c0c0c0',
    desktopText: '#ffffff',
    inactiveBorder: '#b4c3dc',
    scrollbar: '#dae1ed',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#008080',
    gradientActiveTitle: '#008080',
    gradientInactiveTitle: '#587ab1',
    inactiveTitle: '#587ab1',
    inactiveTitleText: '#000080',
    titleText: '#ffffff',
    menu: '#b4c3dc',
    menuBar: '#b4c3dc',
    menuHilight: '#008080',
    menuText: '#000000',
    grayText: '#587ab1',
    hilight: '#008080',
    hilightText: '#ffffff',
    hotTrackingColor: '#000080',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#c0c0c0',
  },
  '60s-usa': {
    buttonAlternateFace: '#e8b8f0',
    buttonDkShadow: '#000000',
    buttonFace: '#d068d8',
    buttonHilight: '#e8b8f0',
    buttonLight: '#d068d8',
    buttonShadow: '#a030a8',
    buttonText: '#000000',
    activeBorder: '#d068d8',
    appWorkspace: '#800080',
    desktopText: '#ffffff',
    inactiveBorder: '#d068d8',
    scrollbar: '#e8b8f0',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#000080',
    gradientActiveTitle: '#000080',
    gradientInactiveTitle: '#a030a8',
    inactiveTitle: '#a030a8',
    inactiveTitleText: '#e8b8f0',
    titleText: '#ffffff',
    menu: '#d068d8',
    menuBar: '#d068d8',
    menuHilight: '#00ff00',
    menuText: '#000000',
    grayText: '#a030a8',
    hilight: '#00ff00',
    hilightText: '#000000',
    hotTrackingColor: '#000080',
    infoText: '#000000',
    infoWindow: '#ffff00',
    background: '#a030a8',
  },
  'baseball': {
    buttonAlternateFace: '#e8d0b8',
    buttonDkShadow: '#000000',
    buttonFace: '#d0a870',
    buttonHilight: '#e8d0b8',
    buttonLight: '#d0a870',
    buttonShadow: '#a07038',
    buttonText: '#000000',
    activeBorder: '#d0a870',
    appWorkspace: '#9f7335',
    desktopText: '#ffffff',
    inactiveBorder: '#d0a870',
    scrollbar: '#e8d0b8',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#ff0000',
    gradientActiveTitle: '#ff0000',
    gradientInactiveTitle: '#a07038',
    inactiveTitle: '#a07038',
    inactiveTitleText: '#d0a870',
    titleText: '#ffffff',
    menu: '#d0a870',
    menuBar: '#d0a870',
    menuHilight: '#ff0000',
    menuText: '#000000',
    grayText: '#a07038',
    hilight: '#ff0000',
    hilightText: '#ffffff',
    hotTrackingColor: '#800000',
    infoText: '#800000',
    infoWindow: '#e1e0d2',
    background: '#8a664f',
  },
  'dangerous-creatures': {
    buttonAlternateFace: '#b8b8b8',
    buttonDkShadow: '#000000',
    buttonFace: '#707070',
    buttonHilight: '#b8b8b8',
    buttonLight: '#707070',
    buttonShadow: '#484848',
    buttonText: '#000000',
    activeBorder: '#707070',
    appWorkspace: '#484848',
    desktopText: '#ffffff',
    inactiveBorder: '#707070',
    scrollbar: '#b8b8b8',
    window: '#b8b8b8',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#008080',
    gradientActiveTitle: '#008080',
    gradientInactiveTitle: '#484848',
    inactiveTitle: '#484848',
    inactiveTitleText: '#707070',
    titleText: '#ffffff',
    menu: '#707070',
    menuBar: '#707070',
    menuHilight: '#008080',
    menuText: '#000000',
    grayText: '#484848',
    hilight: '#008080',
    hilightText: '#ffffff',
    hotTrackingColor: '#008080',
    infoText: '#800080',
    infoWindow: '#ffffff',
    background: '#000000',
  },
  'inside-your-computer': {
    buttonAlternateFace: '#d8e0d8',
    buttonDkShadow: '#000000',
    buttonFace: '#a8c8a8',
    buttonHilight: '#d8e0d8',
    buttonLight: '#a8c8a8',
    buttonShadow: '#609860',
    buttonText: '#000000',
    activeBorder: '#a8c8a8',
    appWorkspace: '#508f6c',
    desktopText: '#ffffff',
    inactiveBorder: '#a8c8a8',
    scrollbar: '#d8e0d8',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#e00000',
    gradientActiveTitle: '#e00000',
    gradientInactiveTitle: '#60a880',
    inactiveTitle: '#60a880',
    inactiveTitleText: '#d8e0d8',
    titleText: '#ffffff',
    menu: '#a8c8a8',
    menuBar: '#a8c8a8',
    menuHilight: '#f8ffa0',
    menuText: '#000000',
    grayText: '#609860',
    hilight: '#f8ffa0',
    hilightText: '#000000',
    hotTrackingColor: '#004848',
    infoText: '#004848',
    infoWindow: '#ffefd2',
    background: '#000000',
  },
  'jungle': {
    buttonAlternateFace: '#e0d0b8',
    buttonDkShadow: '#000000',
    buttonFace: '#b8a068',
    buttonHilight: '#e0d0b8',
    buttonLight: '#b8a068',
    buttonShadow: '#807040',
    buttonText: '#000000',
    activeBorder: '#b8a068',
    appWorkspace: '#826d3e',
    desktopText: '#ffffff',
    inactiveBorder: '#b8a068',
    scrollbar: '#e0d0b8',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#000000',
    gradientActiveTitle: '#000000',
    gradientInactiveTitle: '#807040',
    inactiveTitle: '#807040',
    inactiveTitleText: '#800000',
    titleText: '#f09010',
    menu: '#b8a068',
    menuBar: '#b8a068',
    menuHilight: '#800000',
    menuText: '#000000',
    grayText: '#807040',
    hilight: '#800000',
    hilightText: '#f09010',
    hotTrackingColor: '#800000',
    infoText: '#000000',
    infoWindow: '#ffffff',
    background: '#000000',
  },
  'leonardo-da-vinci': {
    buttonAlternateFace: '#dfd2d0',
    buttonDkShadow: '#000000',
    buttonFace: '#bfa59f',
    buttonHilight: '#dfd2d0',
    buttonLight: '#bfa59f',
    buttonShadow: '#8b655c',
    buttonText: '#000000',
    activeBorder: '#bfa59f',
    appWorkspace: '#8b655c',
    desktopText: '#ffffff',
    inactiveBorder: '#bfa59f',
    scrollbar: '#dfd2d0',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#800000',
    gradientActiveTitle: '#800000',
    gradientInactiveTitle: '#8b655c',
    inactiveTitle: '#8b655c',
    inactiveTitleText: '#dfd2d0',
    titleText: '#ffffff',
    menu: '#bfa59f',
    menuBar: '#bfa59f',
    menuHilight: '#800000',
    menuText: '#000000',
    grayText: '#8b655c',
    hilight: '#800000',
    hilightText: '#ffffff',
    hotTrackingColor: '#800000',
    infoText: '#000000',
    infoWindow: '#ffffff',
    background: '#8b655c',
  },
  'more-windows': {
    buttonAlternateFace: '#c8d0d0',
    buttonDkShadow: '#000000',
    buttonFace: '#9098a0',
    buttonHilight: '#c8d0d0',
    buttonLight: '#9098a0',
    buttonShadow: '#606870',
    buttonText: '#000000',
    activeBorder: '#9098a0',
    appWorkspace: '#5c656d',
    desktopText: '#ffffff',
    inactiveBorder: '#9098a0',
    scrollbar: '#c8d0d0',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#000000',
    gradientActiveTitle: '#000000',
    gradientInactiveTitle: '#606870',
    inactiveTitle: '#606870',
    inactiveTitleText: '#c8c8d0',
    titleText: '#f0d030',
    menu: '#9098a0',
    menuBar: '#9098a0',
    menuHilight: '#f0d030',
    menuText: '#000000',
    grayText: '#606870',
    hilight: '#f0d030',
    hilightText: '#000000',
    hotTrackingColor: '#f0d030',
    infoText: '#000000',
    infoWindow: '#f0d030',
    background: '#000000',
  },
  'mystery': {
    buttonAlternateFace: '#b0c0b0',
    buttonDkShadow: '#000000',
    buttonFace: '#687868',
    buttonHilight: '#b0c0b0',
    buttonLight: '#687868',
    buttonShadow: '#485048',
    buttonText: '#000000',
    activeBorder: '#687868',
    appWorkspace: '#485048',
    desktopText: '#ffffff',
    inactiveBorder: '#687868',
    scrollbar: '#b0c0b0',
    window: '#fffff0',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#503840',
    gradientActiveTitle: '#503840',
    gradientInactiveTitle: '#485048',
    inactiveTitle: '#485048',
    inactiveTitleText: '#687868',
    titleText: '#fffff0',
    menu: '#687868',
    menuBar: '#687868',
    menuHilight: '#b87840',
    menuText: '#000000',
    grayText: '#485048',
    hilight: '#b87840',
    hilightText: '#ffffff',
    hotTrackingColor: '#b87840',
    infoText: '#000000',
    infoWindow: '#ced9ce',
    background: '#000000',
  },
  'nature': {
    buttonAlternateFace: '#f0e0d0',
    buttonDkShadow: '#000000',
    buttonFace: '#d8c0a0',
    buttonHilight: '#f0e0d0',
    buttonLight: '#d8c0a0',
    buttonShadow: '#b08848',
    buttonText: '#000000',
    activeBorder: '#d8c0a0',
    appWorkspace: '#9b7753',
    desktopText: '#ffffff',
    inactiveBorder: '#d8c0a0',
    scrollbar: '#f0e0d0',
    window: '#f0e8d8',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#004848',
    gradientActiveTitle: '#004848',
    gradientInactiveTitle: '#685038',
    inactiveTitle: '#685038',
    inactiveTitleText: '#000000',
    titleText: '#f0e8d8',
    menu: '#d8c0a0',
    menuBar: '#d8c0a0',
    menuHilight: '#b09070',
    menuText: '#000000',
    grayText: '#b08848',
    hilight: '#b09070',
    hilightText: '#000000',
    hotTrackingColor: '#004848',
    infoText: '#004848',
    infoWindow: '#ffffff',
    background: '#000000',
  },
  'science': {
    buttonAlternateFace: '#c1ccd9',
    buttonDkShadow: '#000000',
    buttonFace: '#8399b1',
    buttonHilight: '#c1ccd9',
    buttonLight: '#8399b1',
    buttonShadow: '#4f657d',
    buttonText: '#000000',
    activeBorder: '#8399b1',
    appWorkspace: '#808080',
    desktopText: '#ffffff',
    inactiveBorder: '#8399b1',
    scrollbar: '#c1ccd9',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#008080',
    gradientActiveTitle: '#008080',
    gradientInactiveTitle: '#a0a0a4',
    inactiveTitle: '#a0a0a4',
    inactiveTitleText: '#c1ccd9',
    titleText: '#ffffff',
    menu: '#8399b1',
    menuBar: '#8399b1',
    menuHilight: '#008080',
    menuText: '#000000',
    grayText: '#4f657d',
    hilight: '#008080',
    hilightText: '#ffffff',
    hotTrackingColor: '#008080',
    infoText: '#000000',
    infoWindow: '#c1ccd9',
    background: '#4f657d',
  },
  'space': {
    buttonAlternateFace: '#c0c8d0',
    buttonDkShadow: '#000000',
    buttonFace: '#809098',
    buttonHilight: '#c0c8d0',
    buttonLight: '#809098',
    buttonShadow: '#506068',
    buttonText: '#000000',
    activeBorder: '#809098',
    appWorkspace: '#536066',
    desktopText: '#ffffff',
    inactiveBorder: '#809098',
    scrollbar: '#c0c8d0',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#000000',
    gradientActiveTitle: '#000000',
    gradientInactiveTitle: '#506068',
    inactiveTitle: '#506068',
    inactiveTitleText: '#c0c0c0',
    titleText: '#00ff00',
    menu: '#809098',
    menuBar: '#809098',
    menuHilight: '#000000',
    menuText: '#000000',
    grayText: '#506068',
    hilight: '#000000',
    hilightText: '#00ff00',
    hotTrackingColor: '#00ff00',
    infoText: '#000000',
    infoWindow: '#ffffff',
    background: '#000000',
  },
  'sports': {
    buttonAlternateFace: '#d8f0d0',
    buttonDkShadow: '#000000',
    buttonFace: '#b0e0a0',
    buttonHilight: '#d8f0d0',
    buttonLight: '#c0c0c0',
    buttonShadow: '#68b848',
    buttonText: '#000000',
    activeBorder: '#b0e0a0',
    appWorkspace: '#d8f0d0',
    desktopText: '#ffffff',
    inactiveBorder: '#68b848',
    scrollbar: '#c0c0c0',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#008000',
    activeTitle: '#008080',
    gradientActiveTitle: '#008080',
    gradientInactiveTitle: '#008000',
    inactiveTitle: '#008000',
    inactiveTitleText: '#b0e0a0',
    titleText: '#000000',
    menu: '#b0e0a0',
    menuBar: '#b0e0a0',
    menuHilight: '#ffff00',
    menuText: '#008000',
    grayText: '#68b848',
    hilight: '#ffff00',
    hilightText: '#000000',
    hotTrackingColor: '#008000',
    infoText: '#000000',
    infoWindow: '#ffff00',
    background: '#000000',
  },
  'the-golden-era': {
    buttonAlternateFace: '#dce4dc',
    buttonDkShadow: '#000000',
    buttonFace: '#b8c8b8',
    buttonHilight: '#dce4dc',
    buttonLight: '#b8c8b8',
    buttonShadow: '#708f70',
    buttonText: '#000000',
    activeBorder: '#b8c8b8',
    appWorkspace: '#708f70',
    desktopText: '#ffffff',
    inactiveBorder: '#b8c8b8',
    scrollbar: '#dce4dc',
    window: '#fff8e0',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#d87060',
    gradientActiveTitle: '#d87060',
    gradientInactiveTitle: '#708f70',
    inactiveTitle: '#708f70',
    inactiveTitleText: '#000000',
    titleText: '#fff8e0',
    menu: '#b8c8b8',
    menuBar: '#b8c8b8',
    menuHilight: '#8088a8',
    menuText: '#000000',
    grayText: '#708f70',
    hilight: '#8088a8',
    hilightText: '#fff8e0',
    hotTrackingColor: '#8088a8',
    infoText: '#000000',
    infoWindow: '#ffffe1',
    background: '#000000',
  },
  'travel': {
    buttonAlternateFace: '#c8c0b8',
    buttonDkShadow: '#000000',
    buttonFace: '#908070',
    buttonHilight: '#c8c0b8',
    buttonLight: '#908070',
    buttonShadow: '#605848',
    buttonText: '#000000',
    activeBorder: '#908070',
    appWorkspace: '#5f5449',
    desktopText: '#ffffff',
    inactiveBorder: '#908070',
    scrollbar: '#c8c0b8',
    window: '#d8d0c8',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#404878',
    gradientActiveTitle: '#404878',
    gradientInactiveTitle: '#605848',
    inactiveTitle: '#605848',
    inactiveTitleText: '#908070',
    titleText: '#e0e0d8',
    menu: '#908070',
    menuBar: '#908070',
    menuHilight: '#486050',
    menuText: '#000000',
    grayText: '#605848',
    hilight: '#486050',
    hilightText: '#e0e0d8',
    hotTrackingColor: '#404878',
    infoText: '#404878',
    infoWindow: '#ffffff',
    background: '#000000',
  },
  'underwater': {
    buttonAlternateFace: '#98b0e0',
    buttonDkShadow: '#000000',
    buttonFace: '#3868c8',
    buttonHilight: '#98b0e0',
    buttonLight: '#3868c8',
    buttonShadow: '#284880',
    buttonText: '#000000',
    activeBorder: '#3868c8',
    appWorkspace: '#254483',
    desktopText: '#ffffff',
    inactiveBorder: '#3868c8',
    scrollbar: '#98b0e0',
    window: '#ffffff',
    windowFrame: '#000000',
    windowText: '#000000',
    activeTitle: '#000030',
    gradientActiveTitle: '#000030',
    gradientInactiveTitle: '#284880',
    inactiveTitle: '#284880',
    inactiveTitleText: '#a8b8d8',
    titleText: '#ffc040',
    menu: '#3868c8',
    menuBar: '#3868c8',
    menuHilight: '#ffc040',
    menuText: '#000000',
    grayText: '#284880',
    hilight: '#ffc040',
    hilightText: '#000000',
    hotTrackingColor: '#ffc040',
    infoText: '#800080',
    infoWindow: '#ffffff',
    background: '#284880',
  },
}

function createThemedDefinition(options: {
  id: string
  name: string
  iconSchemeId: Exclude<DesktopIconSchemeId, 'default'>
  wallpaperId: string
  hasScreenSaver?: boolean
  hasSounds?: boolean
}): DesktopThemeDefinition {
  const colors = WIN98_DESKTOP_THEME_COLORS[options.iconSchemeId]
  const wallpaperEntry = getWallpaperEntry(options.wallpaperId)
  return {
    id: options.id,
    name: options.name,
    builtIn: true,
    colors,
    wallpaperId: options.wallpaperId,
    wallpaperMode: wallpaperEntry?.defaultMode ?? 'stretch',
    wallpaperSrc: wallpaperEntry?.src ?? null,
    desktopBgColor: colors.background,
    desktopIconSchemeId: options.iconSchemeId,
    cursorSchemeId: options.iconSchemeId,
    hasScreenSaver: options.hasScreenSaver ?? false,
    hasSounds: options.hasSounds ?? true,
  }
}

export const BUILT_IN_DESKTOP_THEMES: readonly DesktopThemeDefinition[] = [
  {
    id: 'windows-default',
    name: 'Windows Default',
    builtIn: true,
    colors: BUILT_IN_APPEARANCE_SCHEME_COLORS['windows-standard'],
    baseColorSchemeId: 'windows-standard',
    wallpaperId: 'none',
    wallpaperMode: 'tiled',
    wallpaperSrc: null,
    desktopBgColor: '#008080',
    desktopIconSchemeId: 'default',
    cursorSchemeId: DEFAULT_CURSOR_SCHEME_ID,
    hasScreenSaver: false,
    hasSounds: false,
  },
  createThemedDefinition({
    id: '60s-usa',
    name: 'The 60\'s USA',
    iconSchemeId: '60s-usa',
    wallpaperId: 'theme-60s-usa',
  }),
  createThemedDefinition({
    id: 'baseball',
    name: 'Baseball',
    iconSchemeId: 'baseball',
    wallpaperId: 'theme-baseball',
  }),
  createThemedDefinition({
    id: 'dangerous-creatures',
    name: 'Dangerous Creatures',
    iconSchemeId: 'dangerous-creatures',
    wallpaperId: 'theme-dangerous-creatures',
  }),
  createThemedDefinition({
    id: 'inside-your-computer',
    name: 'Inside your Computer',
    iconSchemeId: 'inside-your-computer',
    wallpaperId: 'theme-inside-your-computer',
  }),
  createThemedDefinition({
    id: 'jungle',
    name: 'Jungle',
    iconSchemeId: 'jungle',
    wallpaperId: 'theme-jungle',
  }),
  createThemedDefinition({
    id: 'leonardo-da-vinci',
    name: 'Leonardo da Vinci',
    iconSchemeId: 'leonardo-da-vinci',
    wallpaperId: 'theme-leonardo-da-vinci',
  }),
  createThemedDefinition({
    id: 'more-windows',
    name: 'More Windows',
    iconSchemeId: 'more-windows',
    wallpaperId: 'theme-more-windows',
  }),
  createThemedDefinition({
    id: 'mystery',
    name: 'Mystery',
    iconSchemeId: 'mystery',
    wallpaperId: 'theme-mystery',
  }),
  createThemedDefinition({
    id: 'nature',
    name: 'Nature',
    iconSchemeId: 'nature',
    wallpaperId: 'theme-nature',
  }),
  createThemedDefinition({
    id: 'science',
    name: 'Science',
    iconSchemeId: 'science',
    wallpaperId: 'theme-science',
  }),
  createThemedDefinition({
    id: 'space',
    name: 'Space',
    iconSchemeId: 'space',
    wallpaperId: 'theme-space',
    hasScreenSaver: true,
  }),
  createThemedDefinition({
    id: 'sports',
    name: 'Sports',
    iconSchemeId: 'sports',
    wallpaperId: 'theme-sports',
  }),
  createThemedDefinition({
    id: 'the-golden-era',
    name: 'The Golden Era',
    iconSchemeId: 'the-golden-era',
    wallpaperId: 'theme-golden-era',
  }),
  createThemedDefinition({
    id: 'travel',
    name: 'Travel',
    iconSchemeId: 'travel',
    wallpaperId: 'theme-travel',
  }),
  createThemedDefinition({
    id: 'underwater',
    name: 'Underwater',
    iconSchemeId: 'underwater',
    wallpaperId: 'theme-underwater',
    hasScreenSaver: true,
  }),
  createThemedDefinition({
    id: 'windows-98',
    name: 'Windows 98',
    iconSchemeId: 'windows-98',
    wallpaperId: 'theme-windows-98',
  }),
]

export function getBuiltInDesktopTheme(id: string): DesktopThemeDefinition | undefined {
  return BUILT_IN_DESKTOP_THEMES.find(theme => theme.id === id)
}

export function getAppearanceSchemeColors(themeId: ThemeId): SystemThemeColors {
  if ((themeIds as readonly string[]).includes(themeId))
    return BUILT_IN_APPEARANCE_SCHEME_COLORS[themeId]
  return DEFAULT_SYSTEM_THEME_COLORS
}

export function getAppearanceSchemeDesktopColor(themeId: ThemeId): string {
  return getAppearanceSchemeColors(themeId).background
}

function isValidWallpaperMode(value: unknown): value is WallpaperMode {
  return value === 'tiled' || value === 'centered' || value === 'stretch' || value === 'fill'
}

export function parseStoredSavedDesktopThemes(value: unknown): DesktopThemeDefinition[] {
  if (!Array.isArray(value))
    return []
  const out: DesktopThemeDefinition[] = []
  for (const item of value) {
    if (!item || typeof item !== 'object')
      continue
    const record = item as Partial<DesktopThemeDefinition>
    if (typeof record.id !== 'string' || !record.id || typeof record.name !== 'string' || !record.name.trim())
      continue
    const colors = parseStoredSystemThemeColors(record.colors)
    if (!colors)
      continue
    const wallpaperId = typeof record.wallpaperId === 'string'
      ? record.wallpaperId
      : 'none'
    const wallpaperEntry = getWallpaperEntry(wallpaperId)
    const wallpaperMode = isValidWallpaperMode(record.wallpaperMode)
      ? record.wallpaperMode
      : 'centered'
    const wallpaperSrc = typeof record.wallpaperSrc === 'string' && record.wallpaperSrc
      ? record.wallpaperSrc
      : (wallpaperEntry?.src || null)
    const desktopBgColor = typeof record.desktopBgColor === 'string'
      ? (parseColorToHex(record.desktopBgColor) ?? colors.background)
      : colors.background
    const desktopIconSchemeId = isDesktopIconSchemeId(record.desktopIconSchemeId)
      ? record.desktopIconSchemeId
      : 'default'
    const baseColorSchemeId = typeof record.baseColorSchemeId === 'string' && (themeIds as readonly string[]).includes(record.baseColorSchemeId)
      ? record.baseColorSchemeId as ThemeId
      : undefined
    const cursorSchemeId = isCursorSchemeId(record.cursorSchemeId)
      ? record.cursorSchemeId
      : undefined
    out.push({
      id: record.id,
      name: record.name.trim(),
      builtIn: false,
      colors,
      baseColorSchemeId,
      wallpaperId,
      wallpaperMode,
      wallpaperSrc,
      desktopBgColor,
      desktopIconSchemeId,
      customIcons: parseStoredCustomDesktopIcons(record.customIcons),
      cursorSchemeId,
      hasScreenSaver: Boolean(record.hasScreenSaver),
      hasSounds: Boolean(record.hasSounds),
    })
  }
  return out
}

export function buildUniqueCustomThemeId(name: string, existingIds: ReadonlySet<string>): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'custom-theme'
  let candidate = `custom:${slug}`
  let counter = 2
  while (existingIds.has(candidate)) {
    candidate = `custom:${slug}-${counter}`
    counter += 1
  }
  return candidate
}

export function buildUniqueCustomThemeName(name: string, existingNames: readonly string[]): string {
  const trimmed = name.trim()
  const lowerNames = new Set(existingNames.map(item => item.toLowerCase()))
  if (!lowerNames.has(trimmed.toLowerCase()))
    return trimmed
  let counter = 2
  while (lowerNames.has(`${trimmed} (${counter})`.toLowerCase())) {
    counter += 1
  }
  return `${trimmed} (${counter})`
}

function parseIniSections(text: string): Record<string, Record<string, string>> {
  const sections: Record<string, Record<string, string>> = {}
  let currentSection: string | null = null
  const lines = text.split(/\r?\n/)
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line || line.startsWith(';') || line.startsWith('#'))
      continue
    const sectionMatch = /^\[([^\]]+)\]$/.exec(line)
    if (sectionMatch) {
      currentSection = sectionMatch[1].trim()
      if (!sections[currentSection])
        sections[currentSection] = {}
      continue
    }
    const eqIndex = line.indexOf('=')
    if (eqIndex === -1)
      continue
    const key = line.slice(0, eqIndex).trim()
    const value = line.slice(eqIndex + 1).trim()
    if (currentSection) {
      sections[currentSection][key] = value
    }
    else {
      sections.__root = {
        ...(sections.__root ?? {}),
        [key]: value,
      }
    }
  }
  return sections
}

function normalizeLookupKey(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

function matchKnownWallpaper(wallpaperPath: string | undefined): { id: string, src: string | null, mode: WallpaperMode } {
  if (!wallpaperPath)
    return { id: 'none', src: null, mode: 'tiled' }
  const withoutEnvPrefix = wallpaperPath.replace(/^%(?:ThemeDir|WinDir)%[\\/]?/i, '')
  const fileName = withoutEnvPrefix.replace(/\\/g, '/').split('/').pop()?.trim() ?? ''
  if (!fileName)
    return { id: 'none', src: null, mode: 'tiled' }
  const baseName = fileName.replace(/\.[^.]+$/, '')
  const targetKey = normalizeLookupKey(baseName)
  const strippedKey = targetKey.replace(/wallpaper$/, '')
  const matched = WALLPAPERS.find((entry) => {
    if (entry.id === 'none')
      return false
    const labelKey = normalizeLookupKey(entry.label)
    const idKey = normalizeLookupKey(entry.id.replace(/^theme-/, ''))
    const fileKey = entry.src
      ? normalizeLookupKey(entry.src.split('/').pop()?.replace(/\.[^.]+$/, '') ?? '')
      : ''
    return labelKey === targetKey
      || labelKey === strippedKey
      || idKey === targetKey
      || idKey === strippedKey
      || fileKey === targetKey
      || fileKey === strippedKey
  })
  if (matched)
    return { id: matched.id, src: matched.src || null, mode: matched.defaultMode }
  return { id: 'none', src: null, mode: 'centered' }
}

function matchBuiltInThemeIcons(themeName: string): DesktopIconSchemeId {
  const key = normalizeLookupKey(themeName)
  const matched = BUILT_IN_DESKTOP_THEMES.find(theme => normalizeLookupKey(theme.name) === key || normalizeLookupKey(theme.id) === key)
  return matched?.desktopIconSchemeId ?? 'default'
}

export interface ParsedWinThemeResult {
  theme: DesktopThemeDefinition
  rawWallpaperName: string | null
  rawIconFiles: string[]
  hasScreenSaver: boolean
  hasSounds: boolean
}

export function parseWinThemeFile(content: string, fileName?: string): ParsedWinThemeResult | null {
  const sections = parseIniSections(content)
  const colorsSectionKey = Object.keys(sections).find(key => key.toLowerCase() === 'control panel\\colors')
  if (!colorsSectionKey)
    return null
  const rawColors = sections[colorsSectionKey]
  if (!rawColors || Object.keys(rawColors).length === 0)
    return null

  const lookup = new Map<string, string>()
  for (const [key, value] of Object.entries(rawColors)) {
    lookup.set(key.toLowerCase(), value)
  }

  const pickColor = (winKey: string, fallback: string): string => {
    const raw = lookup.get(winKey.toLowerCase())
    return raw
      ? (parseColorToHex(raw) ?? fallback)
      : fallback
  }

  const colors: SystemThemeColors = {
    ...DEFAULT_SYSTEM_THEME_COLORS,
    buttonAlternateFace: pickColor('ButtonAlternateFace', DEFAULT_SYSTEM_THEME_COLORS.buttonAlternateFace),
    buttonDkShadow: pickColor('ButtonDkShadow', DEFAULT_SYSTEM_THEME_COLORS.buttonDkShadow),
    buttonFace: pickColor('ButtonFace', DEFAULT_SYSTEM_THEME_COLORS.buttonFace),
    buttonHilight: pickColor('ButtonHilight', DEFAULT_SYSTEM_THEME_COLORS.buttonHilight),
    buttonLight: pickColor('ButtonLight', pickColor('ButtonFace', DEFAULT_SYSTEM_THEME_COLORS.buttonLight)),
    buttonShadow: pickColor('ButtonShadow', DEFAULT_SYSTEM_THEME_COLORS.buttonShadow),
    buttonText: pickColor('ButtonText', DEFAULT_SYSTEM_THEME_COLORS.buttonText),
    activeBorder: pickColor('ActiveBorder', DEFAULT_SYSTEM_THEME_COLORS.activeBorder),
    appWorkspace: pickColor('AppWorkspace', DEFAULT_SYSTEM_THEME_COLORS.appWorkspace),
    desktopText: '#ffffff',
    inactiveBorder: pickColor('InactiveBorder', DEFAULT_SYSTEM_THEME_COLORS.inactiveBorder),
    scrollbar: pickColor('Scrollbar', DEFAULT_SYSTEM_THEME_COLORS.scrollbar),
    window: pickColor('Window', DEFAULT_SYSTEM_THEME_COLORS.window),
    windowFrame: pickColor('WindowFrame', DEFAULT_SYSTEM_THEME_COLORS.windowFrame),
    windowText: pickColor('WindowText', DEFAULT_SYSTEM_THEME_COLORS.windowText),
    activeTitle: pickColor('ActiveTitle', DEFAULT_SYSTEM_THEME_COLORS.activeTitle),
    gradientActiveTitle: pickColor('GradientActiveTitle', pickColor('ActiveTitle', DEFAULT_SYSTEM_THEME_COLORS.gradientActiveTitle)),
    gradientInactiveTitle: pickColor('GradientInactiveTitle', pickColor('InactiveTitle', DEFAULT_SYSTEM_THEME_COLORS.gradientInactiveTitle)),
    inactiveTitle: pickColor('InactiveTitle', DEFAULT_SYSTEM_THEME_COLORS.inactiveTitle),
    inactiveTitleText: pickColor('InactiveTitleText', DEFAULT_SYSTEM_THEME_COLORS.inactiveTitleText),
    titleText: pickColor('TitleText', DEFAULT_SYSTEM_THEME_COLORS.titleText),
    menu: pickColor('Menu', DEFAULT_SYSTEM_THEME_COLORS.menu),
    menuBar: pickColor('Menu', DEFAULT_SYSTEM_THEME_COLORS.menu),
    menuHilight: pickColor('MenuHilight', pickColor('Hilight', DEFAULT_SYSTEM_THEME_COLORS.menuHilight)),
    menuText: pickColor('MenuText', DEFAULT_SYSTEM_THEME_COLORS.menuText),
    grayText: pickColor('GrayText', DEFAULT_SYSTEM_THEME_COLORS.grayText),
    hilight: pickColor('Hilight', DEFAULT_SYSTEM_THEME_COLORS.hilight),
    hilightText: pickColor('HilightText', DEFAULT_SYSTEM_THEME_COLORS.hilightText),
    hotTrackingColor: pickColor('HotTrackingColor', pickColor('Hilight', DEFAULT_SYSTEM_THEME_COLORS.hotTrackingColor)),
    infoText: pickColor('InfoText', DEFAULT_SYSTEM_THEME_COLORS.infoText),
    infoWindow: pickColor('InfoWindow', DEFAULT_SYSTEM_THEME_COLORS.infoWindow),
    background: pickColor('Background', DEFAULT_SYSTEM_THEME_COLORS.background),
  }

  const desktopSectionKey = Object.keys(sections).find(key => key.toLowerCase() === 'control panel\\desktop')
  const desktopSection = desktopSectionKey ? sections[desktopSectionKey] : undefined
  const wallpaperRaw = desktopSection?.Wallpaper || desktopSection?.wallpaper
  const wallpaperStyleRaw = desktopSection?.WallpaperStyle ?? desktopSection?.wallpaperStyle
  const tileWallpaperRaw = desktopSection?.TileWallpaper ?? desktopSection?.tileWallpaper
  const matchedWallpaper = matchKnownWallpaper(wallpaperRaw)
  let wallpaperMode: WallpaperMode = matchedWallpaper.mode
  if (tileWallpaperRaw === '1')
    wallpaperMode = 'tiled'
  else if (wallpaperStyleRaw === '2')
    wallpaperMode = 'stretch'
  else if (tileWallpaperRaw === '0' && wallpaperStyleRaw === '0' && matchedWallpaper.id !== 'none')
    wallpaperMode = 'centered'

  const rawName = (fileName ?? 'Custom Theme').replace(/\.[^.]+$/, '').trim() || 'Custom Theme'
  const builtInIconMatch = matchBuiltInThemeIcons(rawName)
  const hasScreenSaver = Boolean(desktopSection?.ScreenSaveActive === '1' || desktopSection?.SCRNSAVE_EXE)

  const rawIconFiles: string[] = []
  for (const [sectionName, sectionValues] of Object.entries(sections)) {
    if (sectionName.toLowerCase().startsWith('clsid\\') && sectionName.toLowerCase().endsWith('\\defaulticon')) {
      for (const value of Object.values(sectionValues)) {
        if (value.trim())
          rawIconFiles.push(value.trim())
      }
    }
  }

  const hasSounds = Object.keys(sections).some(section => section.toLowerCase().startsWith('appevents\\schemes\\apps\\'))

  return {
    theme: {
      id: `loaded:${normalizeLookupKey(rawName) || 'theme'}`,
      name: rawName,
      builtIn: false,
      colors,
      wallpaperId: matchedWallpaper.id,
      wallpaperMode,
      wallpaperSrc: matchedWallpaper.src,
      desktopBgColor: colors.background,
      desktopIconSchemeId: builtInIconMatch,
      cursorSchemeId: builtInIconMatch === 'default'
        ? DEFAULT_CURSOR_SCHEME_ID
        : builtInIconMatch,
      hasScreenSaver,
      hasSounds,
    },
    rawWallpaperName: wallpaperRaw
      ? (wallpaperRaw.replace(/\\/g, '/').split('/').pop() ?? null)
      : null,
    rawIconFiles,
    hasScreenSaver,
    hasSounds,
  }
}

function hexToRgbTriple(hex: string): string {
  const normalized = parseColorToHex(hex) ?? '#000000'
  const red = Number.parseInt(normalized.slice(1, 3), 16)
  const green = Number.parseInt(normalized.slice(3, 5), 16)
  const blue = Number.parseInt(normalized.slice(5, 7), 16)
  return `${red} ${green} ${blue}`
}

export function serializeWinThemeFile(theme: DesktopThemeDefinition): string {
  const c = theme.colors
  const tileWallpaper = theme.wallpaperMode === 'tiled'
    ? '1'
    : '0'
  const wallpaperStyle = theme.wallpaperMode === 'stretch' || theme.wallpaperMode === 'fill'
    ? '2'
    : '0'
  const wallpaperFile = theme.wallpaperSrc
    ? (theme.wallpaperSrc.split('/').pop() ?? '')
    : ''
  return [
    '[Control Panel\\Colors]',
    `ActiveTitle=${hexToRgbTriple(c.activeTitle)}`,
    `Background=${hexToRgbTriple(theme.desktopBgColor)}`,
    `Hilight=${hexToRgbTriple(c.hilight)}`,
    `HilightText=${hexToRgbTriple(c.hilightText)}`,
    `TitleText=${hexToRgbTriple(c.titleText)}`,
    `Window=${hexToRgbTriple(c.window)}`,
    `WindowText=${hexToRgbTriple(c.windowText)}`,
    `Scrollbar=${hexToRgbTriple(c.scrollbar)}`,
    `InactiveTitle=${hexToRgbTriple(c.inactiveTitle)}`,
    `Menu=${hexToRgbTriple(c.menu)}`,
    `WindowFrame=${hexToRgbTriple(c.windowFrame)}`,
    `MenuText=${hexToRgbTriple(c.menuText)}`,
    `ActiveBorder=${hexToRgbTriple(c.activeBorder)}`,
    `InactiveBorder=${hexToRgbTriple(c.inactiveBorder)}`,
    `AppWorkspace=${hexToRgbTriple(c.appWorkspace)}`,
    `ButtonFace=${hexToRgbTriple(c.buttonFace)}`,
    `ButtonShadow=${hexToRgbTriple(c.buttonShadow)}`,
    `GrayText=${hexToRgbTriple(c.grayText)}`,
    `ButtonText=${hexToRgbTriple(c.buttonText)}`,
    `InactiveTitleText=${hexToRgbTriple(c.inactiveTitleText)}`,
    `ButtonHilight=${hexToRgbTriple(c.buttonHilight)}`,
    `ButtonDkShadow=${hexToRgbTriple(c.buttonDkShadow)}`,
    `ButtonLight=${hexToRgbTriple(c.buttonLight)}`,
    `InfoText=${hexToRgbTriple(c.infoText)}`,
    `InfoWindow=${hexToRgbTriple(c.infoWindow)}`,
    '',
    '[Control Panel\\Desktop]',
    `Wallpaper=${wallpaperFile}`,
    `TileWallpaper=${tileWallpaper}`,
    `WallpaperStyle=${wallpaperStyle}`,
    'Pattern=(None)',
    '',
  ].join('\r\n')
}
