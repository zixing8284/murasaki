import type { ThemeId } from '@murasaki-io/react98'
import type { CursorSchemeId } from '../../lib/cursor-scheme'
import type {
  DesktopIconAssets,
  DesktopIconSchemeId,
  DesktopThemeApplyFlags,
  DesktopThemeDefinition,
  SystemThemeColors,
} from '../../lib/desktop-themes'
import type { WallpaperSettings } from '../../lib/wallpapers'
import { themeLabels } from '@murasaki-io/react98'
import {
  BUILT_IN_DESKTOP_THEMES,
  CURRENT_WINDOWS_SETTINGS_ID,
  DEFAULT_DESKTOP_ICON_ASSETS,
  getAppearanceSchemeColors,
  getDesktopIconAssets,
} from '../../lib/desktop-themes'
import { getWallpaperEntry } from '../../lib/wallpapers'

export function resolveEffectiveSystemColors(
  themeId: ThemeId,
  customColors: SystemThemeColors | null,
): SystemThemeColors {
  return customColors ?? getAppearanceSchemeColors(themeId)
}

export interface BuildCurrentSettingsInput {
  themeId: ThemeId
  customSystemColors: SystemThemeColors | null
  customSystemColorsLabel: string | null
  wallpaper: WallpaperSettings
  customWallpaperUrl: string | null
  desktopBgColor: string
  desktopIconSchemeId: DesktopIconSchemeId
  customDesktopIcons: Partial<DesktopIconAssets> | null
  cursorSchemeId: CursorSchemeId
}

export function buildCurrentWindowsSettingsDefinition({
  themeId,
  customSystemColors,
  customSystemColorsLabel,
  wallpaper,
  customWallpaperUrl,
  desktopBgColor,
  desktopIconSchemeId,
  customDesktopIcons,
  cursorSchemeId,
}: BuildCurrentSettingsInput): DesktopThemeDefinition {
  const colors = resolveEffectiveSystemColors(themeId, customSystemColors)
  const wallpaperEntry = getWallpaperEntry(wallpaper.id)
  const wallpaperSrc = wallpaper.id === 'none'
    ? null
    : (wallpaper.id.startsWith('custom:')
        ? customWallpaperUrl
        : (wallpaperEntry?.src || null))

  const baseColorSchemeId = customSystemColors
    ? undefined
    : themeId

  void customSystemColorsLabel

  return {
    id: CURRENT_WINDOWS_SETTINGS_ID,
    name: 'Current Windows settings',
    builtIn: false,
    colors,
    baseColorSchemeId,
    wallpaperId: wallpaper.id,
    wallpaperMode: wallpaper.mode,
    wallpaperSrc,
    desktopBgColor,
    desktopIconSchemeId,
    customIcons: customDesktopIcons,
    cursorSchemeId,
    hasScreenSaver: false,
    hasSounds: false,
  }
}

export interface ApplyDesktopThemeCallbacks {
  setTheme: (id: ThemeId) => void
  setCustomSystemColors: (colors: SystemThemeColors | null) => void
  setCustomSystemColorsLabel: (label: string | null) => void
  setDesktopBgColor: (color: string) => void
  setIconLabelBgColor: (color: string) => void
  setWallpaper: (next: WallpaperSettings) => void
  setDesktopIconScheme: (schemeId: DesktopIconSchemeId) => void
  setCustomDesktopIcons: (icons: Partial<DesktopIconAssets> | null) => void
  setCursorSchemeId: (schemeId: CursorSchemeId) => void
  setActiveDesktopThemeId: (themeId: string | null) => void
}

export function applyDesktopThemeSettings(
  theme: DesktopThemeDefinition,
  flags: DesktopThemeApplyFlags,
  callbacks: ApplyDesktopThemeCallbacks,
): boolean {
  if (flags.colors) {
    if (theme.baseColorSchemeId && theme.id !== 'windows-default') {
      callbacks.setTheme(theme.baseColorSchemeId)
      callbacks.setCustomSystemColors(null)
      callbacks.setCustomSystemColorsLabel(null)
    }
    else if (theme.id === 'windows-default') {
      callbacks.setTheme('windows-standard')
      callbacks.setCustomSystemColors(null)
      callbacks.setCustomSystemColorsLabel(null)
    }
    else {
      callbacks.setTheme('windows-standard')
      callbacks.setCustomSystemColors(theme.colors)
      callbacks.setCustomSystemColorsLabel(theme.name)
    }
    callbacks.setDesktopBgColor(theme.desktopBgColor)
    callbacks.setIconLabelBgColor(theme.desktopBgColor)
  }

  if (flags.desktopWallpaper) {
    callbacks.setWallpaper({
      id: theme.wallpaperId,
      mode: theme.wallpaperMode,
    })
  }

  if (flags.icons) {
    callbacks.setDesktopIconScheme(theme.desktopIconSchemeId)
    callbacks.setCustomDesktopIcons(theme.customIcons ?? null)
  }

  if (flags.mousePointers && theme.cursorSchemeId) {
    callbacks.setCursorSchemeId(theme.cursorSchemeId)
  }

  const appliedAllCoreSettings = flags.colors
    && flags.desktopWallpaper
    && flags.icons
    && flags.mousePointers

  if (theme.id === CURRENT_WINDOWS_SETTINGS_ID) {
    callbacks.setActiveDesktopThemeId(null)
    return true
  }

  if (appliedAllCoreSettings) {
    callbacks.setActiveDesktopThemeId(theme.id)
    return true
  }

  callbacks.setActiveDesktopThemeId(null)
  return false
}

export function doesThemeMatchLiveSystem(
  theme: DesktopThemeDefinition,
  live: {
    colors: SystemThemeColors | null
    wallpaper: WallpaperSettings
    desktopBgColor: string
    desktopIconSchemeId: DesktopIconSchemeId
    cursorSchemeId: CursorSchemeId
  },
): boolean {
  const colorsMatch = live.colors === null
    ? theme.baseColorSchemeId !== undefined || theme.id === 'windows-default'
    : theme.colors.buttonFace.toLowerCase() === live.colors.buttonFace.toLowerCase()
      && theme.colors.activeTitle.toLowerCase() === live.colors.activeTitle.toLowerCase()
      && theme.colors.background.toLowerCase() === live.colors.background.toLowerCase()
  return colorsMatch
    && theme.wallpaperId === live.wallpaper.id
    && theme.wallpaperMode === live.wallpaper.mode
    && theme.desktopBgColor.toLowerCase() === live.desktopBgColor.toLowerCase()
    && theme.desktopIconSchemeId === live.desktopIconSchemeId
    && (theme.cursorSchemeId ?? 'windows-standard') === live.cursorSchemeId
}

export function resolveDesktopThemePreviewAssets(theme: DesktopThemeDefinition): DesktopIconAssets {
  return getDesktopIconAssets(theme.desktopIconSchemeId, theme.customIcons ?? null)
}

export function getBuiltInDesktopThemeIconAssets(schemeId: DesktopIconSchemeId): DesktopIconAssets {
  return getDesktopIconAssets(schemeId) ?? DEFAULT_DESKTOP_ICON_ASSETS
}

export function findThemeById(
  id: string,
  savedThemes: readonly DesktopThemeDefinition[],
  currentSettingsTheme: DesktopThemeDefinition,
): DesktopThemeDefinition {
  if (id === CURRENT_WINDOWS_SETTINGS_ID)
    return currentSettingsTheme
  const builtIn = BUILT_IN_DESKTOP_THEMES.find(theme => theme.id === id)
  if (builtIn)
    return builtIn
  const custom = savedThemes.find(theme => theme.id === id)
  if (custom)
    return custom
  return currentSettingsTheme
}

export function getAppearanceSchemeDisplayName(
  themeId: ThemeId,
  customSystemColors: SystemThemeColors | null,
  customSystemColorsLabel: string | null,
): string {
  if (customSystemColors) {
    if (customSystemColorsLabel)
      return customSystemColorsLabel
    const matchingBuiltIn = BUILT_IN_DESKTOP_THEMES.find(
      theme => theme.colors.buttonFace.toLowerCase() === customSystemColors.buttonFace.toLowerCase()
        && theme.colors.activeTitle.toLowerCase() === customSystemColors.activeTitle.toLowerCase()
        && theme.colors.background.toLowerCase() === customSystemColors.background.toLowerCase(),
    )
    return matchingBuiltIn ? matchingBuiltIn.name : 'Custom'
  }
  return themeLabels[themeId]
}
