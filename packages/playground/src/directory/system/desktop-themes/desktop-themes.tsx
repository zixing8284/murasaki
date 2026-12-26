import type { ProcessComponentProps } from '../../../contexts/process/types'
import type { CursorSchemeId } from '../../../lib/cursor-scheme'
import type {
  DesktopThemeApplyFlags,
  DesktopThemeDefinition,
} from '../../../lib/desktop-themes'
import { Button, Checkbox, GroupBox, Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue, useTheme } from '@murasaki-io/react98'
import { useRef, useState } from 'react'
import { useCursorScheme } from '../../../contexts/cursor-scheme'
import { useProcessActions } from '../../../contexts/process/hooks'
import { useCustomWallpaperUrl } from '../../../hooks/use-custom-wallpaper-url'
import { useDesktopBgColor, useIconLabelBgColor } from '../../../hooks/use-desktop-colors'
import { useCustomDesktopIcons, useDesktopIconAssets, useDesktopIconScheme } from '../../../hooks/use-desktop-icons'
import { useGradientTitlebar } from '../../../hooks/use-display-toggles'
import { useActiveDesktopThemeId, useCustomSystemColors, useCustomSystemColorsLabel, useSavedDesktopThemes } from '../../../hooks/use-system-theme'
import { useWallpaper } from '../../../hooks/use-wallpaper'
import {
  buildUniqueCustomThemeId,
  buildUniqueCustomThemeName,
  BUILT_IN_DESKTOP_THEMES,
  CURRENT_WINDOWS_SETTINGS_ID,
  DEFAULT_THEME_APPLY_FLAGS,
  LOAD_THEME_ID,
  parseWinThemeFile,
  SETTINGS_CHECKBOX_DEFS,
} from '../../../lib/desktop-themes'
import { ModalWindowHost } from '../../../shell/window/modal-window-host'
import { DesktopThemePreview } from '../../shared/desktop-theme-preview'
import {
  applyDesktopThemeSettings,
  buildCurrentWindowsSettingsDefinition,
  doesThemeMatchLiveSystem,
  findThemeById,
  resolveDesktopThemePreviewAssets,
  resolveEffectiveSystemColors,
} from '../../shared/desktop-theme-utils'
import { DeleteThemeDialog, ErrorMessageDialog, SaveThemeDialog } from './save-theme-dialog'
import { ThemeAssetsDialog } from './theme-assets-dialog'

type ActiveDialog
  = | { type: 'none' }
    | { type: 'save', defaultName: string, sourceTheme: DesktopThemeDefinition }
    | { type: 'delete', theme: DesktopThemeDefinition }
    | { type: 'assets', theme: DesktopThemeDefinition }
    | { type: 'error', title: string, message: string }

const SORTED_BUILT_IN_THEMES: readonly DesktopThemeDefinition[] = [...BUILT_IN_DESKTOP_THEMES]
  .sort((a, b) => a.name.localeCompare(b.name))

function areApplyFlagsEqual(a: DesktopThemeApplyFlags, b: DesktopThemeApplyFlags): boolean {
  return a.screenSaver === b.screenSaver
    && a.soundEvents === b.soundEvents
    && a.mousePointers === b.mousePointers
    && a.desktopWallpaper === b.desktopWallpaper
    && a.icons === b.icons
    && a.colors === b.colors
    && a.fontNamesAndStyles === b.fontNamesAndStyles
    && a.fontAndWindowSizes === b.fontAndWindowSizes
}

function resolveInitialSelection(
  activeDesktopThemeId: string | null,
  savedThemes: readonly DesktopThemeDefinition[],
  live: {
    customSystemColors: DesktopThemeDefinition['colors'] | null
    wallpaper: { id: string, mode: DesktopThemeDefinition['wallpaperMode'] }
    desktopBgColor: string
    desktopIconSchemeId: DesktopThemeDefinition['desktopIconSchemeId']
    cursorSchemeId: CursorSchemeId
  },
): string {
  if (!activeDesktopThemeId || activeDesktopThemeId === CURRENT_WINDOWS_SETTINGS_ID)
    return CURRENT_WINDOWS_SETTINGS_ID
  const candidate = SORTED_BUILT_IN_THEMES.find(theme => theme.id === activeDesktopThemeId)
    ?? savedThemes.find(theme => theme.id === activeDesktopThemeId)
  if (!candidate)
    return CURRENT_WINDOWS_SETTINGS_ID
  return doesThemeMatchLiveSystem(candidate, {
    colors: live.customSystemColors,
    wallpaper: live.wallpaper,
    desktopBgColor: live.desktopBgColor,
    desktopIconSchemeId: live.desktopIconSchemeId,
    cursorSchemeId: live.cursorSchemeId,
  })
    ? activeDesktopThemeId
    : CURRENT_WINDOWS_SETTINGS_ID
}

export function DesktopThemes({ windowId }: ProcessComponentProps): React.ReactElement {
  const actions = useProcessActions()
  const { themeId, setTheme } = useTheme()
  const { schemeId: cursorSchemeId, setSchemeId: setCursorSchemeId } = useCursorScheme()
  const [wallpaper, setWallpaper] = useWallpaper()
  const customWallpaperUrl = useCustomWallpaperUrl(wallpaper.id)
  const [desktopBgColor, setDesktopBgColor] = useDesktopBgColor()
  const [, setIconLabelBgColor] = useIconLabelBgColor()
  const [gradientEnabled] = useGradientTitlebar()
  const [customSystemColors, setCustomSystemColors] = useCustomSystemColors()
  const [customSystemColorsLabel, setCustomSystemColorsLabel] = useCustomSystemColorsLabel()
  const [desktopIconSchemeId, setDesktopIconScheme] = useDesktopIconScheme()
  const [customDesktopIcons, setCustomDesktopIcons] = useCustomDesktopIcons()
  const liveDesktopIconAssets = useDesktopIconAssets()
  const [activeDesktopThemeId, setActiveDesktopThemeId] = useActiveDesktopThemeId()
  const [savedThemes, setSavedThemes] = useSavedDesktopThemes()

  const fileInputRef = useRef<HTMLInputElement>(null)
  const initialSelection = resolveInitialSelection(activeDesktopThemeId, savedThemes, {
    customSystemColors,
    wallpaper,
    desktopBgColor,
    desktopIconSchemeId,
    cursorSchemeId,
  })
  const [draftThemeId, setDraftThemeId] = useState<string | null>(null)
  const [appliedThemeId, setAppliedThemeId] = useState<string>(initialSelection)
  const [appliedFlags, setAppliedFlags] = useState<DesktopThemeApplyFlags>(DEFAULT_THEME_APPLY_FLAGS)
  const [flags, setFlags] = useState<DesktopThemeApplyFlags>(DEFAULT_THEME_APPLY_FLAGS)
  const [loadedTheme, setLoadedTheme] = useState<DesktopThemeDefinition | null>(null)
  const [dialog, setDialog] = useState<ActiveDialog>({ type: 'none' })

  const sortedSavedThemes = [...savedThemes].sort((a, b) => a.name.localeCompare(b.name))

  const currentSettingsTheme = buildCurrentWindowsSettingsDefinition({
    themeId,
    customSystemColors,
    customSystemColorsLabel,
    wallpaper,
    customWallpaperUrl,
    desktopBgColor,
    desktopIconSchemeId,
    customDesktopIcons,
    cursorSchemeId,
  })

  const selectedThemeId = draftThemeId ?? (activeDesktopThemeId && (SORTED_BUILT_IN_THEMES.some(t => t.id === activeDesktopThemeId) || sortedSavedThemes.some(t => t.id === activeDesktopThemeId))
    ? activeDesktopThemeId
    : CURRENT_WINDOWS_SETTINGS_ID)

  const resolveSelectedTheme = (id: string): DesktopThemeDefinition => {
    if (loadedTheme && id === loadedTheme.id)
      return loadedTheme
    return findThemeById(id, sortedSavedThemes, currentSettingsTheme)
  }

  const selectedTheme = resolveSelectedTheme(selectedThemeId)
  const selectedPreviewIcons = selectedTheme.id === CURRENT_WINDOWS_SETTINGS_ID
    ? liveDesktopIconAssets
    : resolveDesktopThemePreviewAssets(selectedTheme)
  const selectedPreviewColors = selectedTheme.id === CURRENT_WINDOWS_SETTINGS_ID
    ? resolveEffectiveSystemColors(themeId, customSystemColors)
    : selectedTheme.colors

  const selectedCursorSchemeId: CursorSchemeId = selectedTheme.cursorSchemeId ?? cursorSchemeId

  const isLoadedSelected = loadedTheme !== null && selectedThemeId === loadedTheme.id
  const isSavedSelected = sortedSavedThemes.some(theme => theme.id === selectedThemeId)
  const hasCustomizedFlags = !areApplyFlagsEqual(flags, DEFAULT_THEME_APPLY_FLAGS)
  const canSaveTheme = selectedThemeId === CURRENT_WINDOWS_SETTINGS_ID
    || isLoadedSelected
    || (selectedTheme.builtIn && hasCustomizedFlags)
  const canDeleteTheme = isSavedSelected && !selectedTheme.builtIn

  const hasPendingChanges = selectedThemeId !== appliedThemeId
    || !areApplyFlagsEqual(flags, appliedFlags)

  const handleThemeSelect = (nextValue: string): void => {
    if (nextValue === LOAD_THEME_ID) {
      fileInputRef.current?.click()
      return
    }
    setDraftThemeId(nextValue)
    setFlags(DEFAULT_THEME_APPLY_FLAGS)
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file)
      return
    void parseThemeFileFromBrowser(file, (parsed) => {
      if (!parsed) {
        setDialog({
          type: 'error',
          title: 'Desktop Themes',
          message: 'Could not parse the selected file. The file does not contain a valid Windows color scheme.',
        })
        return
      }
      setLoadedTheme(parsed)
      setDraftThemeId(parsed.id)
      setFlags(DEFAULT_THEME_APPLY_FLAGS)
    }, () => {
      setDialog({
        type: 'error',
        title: 'Desktop Themes',
        message: 'An error occurred while reading the theme file.',
      })
    })
  }

  const applySelectedTheme = (): void => {
    const appliedAsFullMatch = applyDesktopThemeSettings(selectedTheme, flags, {
      setTheme,
      setCustomSystemColors,
      setCustomSystemColorsLabel,
      setDesktopBgColor,
      setIconLabelBgColor,
      setWallpaper,
      setDesktopIconScheme,
      setCustomDesktopIcons,
      setCursorSchemeId,
      setActiveDesktopThemeId,
    })
    const nextAppliedId = appliedAsFullMatch ? selectedTheme.id : CURRENT_WINDOWS_SETTINGS_ID
    setAppliedThemeId(nextAppliedId)
    setAppliedFlags({ ...flags })
    setDraftThemeId(appliedAsFullMatch ? null : CURRENT_WINDOWS_SETTINGS_ID)
  }

  const handleApply = (): void => {
    applySelectedTheme()
  }

  const handleOk = (): void => {
    if (hasPendingChanges)
      applySelectedTheme()
    actions.close(windowId)
  }

  const handleCancel = (): void => {
    actions.close(windowId)
  }

  const handleSaveConfirm = (requestedName: string): void => {
    if (dialog.type !== 'save')
      return
    const existingNames = [
      ...SORTED_BUILT_IN_THEMES.map(theme => theme.name),
      ...savedThemes.map(theme => theme.name),
    ]
    const finalName = buildUniqueCustomThemeName(requestedName, existingNames)
    const existingIds = new Set(savedThemes.map(theme => theme.id))
    const newId = buildUniqueCustomThemeId(finalName, existingIds)
    const source = dialog.sourceTheme
    const newTheme: DesktopThemeDefinition = {
      id: newId,
      name: finalName,
      builtIn: false,
      colors: source.colors,
      baseColorSchemeId: source.baseColorSchemeId,
      wallpaperId: source.wallpaperId,
      wallpaperMode: source.wallpaperMode,
      wallpaperSrc: source.wallpaperSrc,
      desktopBgColor: source.desktopBgColor,
      desktopIconSchemeId: source.desktopIconSchemeId,
      customIcons: source.customIcons ?? null,
      cursorSchemeId: source.cursorSchemeId,
      hasScreenSaver: source.hasScreenSaver ?? false,
      hasSounds: source.hasSounds ?? false,
    }
    setSavedThemes([...savedThemes, newTheme])
    if (loadedTheme && source.id === loadedTheme.id)
      setLoadedTheme(null)
    setDraftThemeId(newId)
    setAppliedThemeId(newId)
    setAppliedFlags({ ...flags })
    setDialog({ type: 'none' })
  }

  const handleDeleteConfirm = (): void => {
    if (dialog.type !== 'delete')
      return
    const targetId = dialog.theme.id
    const remaining = savedThemes.filter(theme => theme.id !== targetId)
    setSavedThemes(remaining)
    if (activeDesktopThemeId === targetId)
      setActiveDesktopThemeId(null)
    setDraftThemeId(CURRENT_WINDOWS_SETTINGS_ID)
    setAppliedThemeId(CURRENT_WINDOWS_SETTINGS_ID)
    setFlags(DEFAULT_THEME_APPLY_FLAGS)
    setAppliedFlags(DEFAULT_THEME_APPLY_FLAGS)
    setDialog({ type: 'none' })
  }

  const handleFlagToggle = (key: keyof DesktopThemeApplyFlags, checked: boolean): void => {
    setFlags(prev => ({ ...prev, [key]: checked }))
  }

  return (
    <ModalWindowHost windowId={windowId}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".theme,.ini,text/plain"
        className="hidden"
        aria-label="Load theme file"
        onChange={handleFileChange}
      />

      <div className="flex h-full min-h-0 flex-col gap-2 p-2">
        <div className="flex shrink-0 items-center gap-1.5">
          <label htmlFor="desktop-theme-select" className="shrink-0 text-(--button-text)">
            <u>T</u>
            heme:
          </label>

          <div className="min-w-0 flex-1">
            <Select
              name="desktop-theme"
              value={selectedThemeId}
              onValueChange={handleThemeSelect}
            >
              <SelectTrigger id="desktop-theme-select" aria-label="Theme" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CURRENT_WINDOWS_SETTINGS_ID}>
                  Current Windows settings
                </SelectItem>
                {SORTED_BUILT_IN_THEMES.map(theme => (
                  <SelectItem key={theme.id} value={theme.id}>
                    {theme.name}
                  </SelectItem>
                ))}
                {sortedSavedThemes.map(theme => (
                  <SelectItem key={theme.id} value={theme.id}>
                    {theme.name}
                  </SelectItem>
                ))}
                <SelectSeparator />
                <SelectItem value={LOAD_THEME_ID}>
                  {'<Load Theme>'}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={() => setDialog({
              type: 'save',
              defaultName: isLoadedSelected
                ? loadedTheme.name
                : '',
              sourceTheme: selectedTheme,
            })}
            disabled={!canSaveTheme}
            className="min-w-18.5 shrink-0"
          >
            Save As...
          </Button>

          <Button
            onClick={() => setDialog({ type: 'delete', theme: selectedTheme })}
            disabled={!canDeleteTheme}
            className="min-w-18.5 shrink-0"
          >
            Delete
          </Button>
        </div>

        <div className="flex min-h-0 flex-1 gap-2.5">
          <div className="flex min-h-0 min-w-0 flex-1 shadow-(--shadow-border-field)">
            <DesktopThemePreview
              colors={selectedPreviewColors}
              wallpaperSrc={selectedTheme.wallpaperSrc}
              wallpaperMode={selectedTheme.wallpaperMode}
              desktopBgColor={selectedTheme.desktopBgColor}
              iconAssets={selectedPreviewIcons}
              gradientTitlebar={gradientEnabled}
            />
          </div>

          <div className="flex w-46 shrink-0 flex-col gap-2 pt-1.5">
            <GroupBox label="Previews" className="mb-0 shrink-0 px-2.5 pb-2 pt-2.5">
              <div className="flex flex-col gap-1.5">
                <Button disabled className="w-full">
                  Screen Saver
                </Button>
                <Button
                  onClick={() => setDialog({ type: 'assets', theme: selectedTheme })}
                  className="w-full"
                >
                  Pointers, Sounds, etc...
                </Button>
              </div>
            </GroupBox>

            <GroupBox label="Settings" className="mb-0 flex min-h-0 flex-1 flex-col px-2.5 pb-2.5 pt-2.5">
              <p className="mb-2 leading-snug text-(--button-text)">
                Click OK or Apply to apply the selected settings to Windows 98.
              </p>

              <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5">
                {SETTINGS_CHECKBOX_DEFS.map(item => (
                  <Checkbox
                    key={item.key}
                    checked={flags[item.key]}
                    onCheckedChange={checked => handleFlagToggle(item.key, checked)}
                  >
                    <span>
                      {item.label.slice(0, item.mnemonicIndex)}
                      <u>{item.label.charAt(item.mnemonicIndex)}</u>
                      {item.label.slice(item.mnemonicIndex + 1)}
                    </span>
                  </Checkbox>
                ))}
              </div>
            </GroupBox>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-1.5 pt-0.5">
          <span
            data-testid="theme-preview-caption"
            className="mr-1 min-w-0 flex-1 truncate text-right text-(--button-text)"
          >
            {`Preview of '${selectedTheme.name}'`}
          </span>
          <Button primary onClick={handleOk} className="min-w-18.5">
            OK
          </Button>
          <Button onClick={handleCancel} className="min-w-18.5">
            Cancel
          </Button>
          <Button onClick={handleApply} disabled={!hasPendingChanges} className="min-w-18.5">
            Apply
          </Button>
        </div>
      </div>

      {dialog.type === 'save' && (
        <SaveThemeDialog
          initialName={dialog.defaultName}
          onSave={handleSaveConfirm}
          onCancel={() => setDialog({ type: 'none' })}
        />
      )}

      {dialog.type === 'delete' && (
        <DeleteThemeDialog
          themeName={dialog.theme.name}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDialog({ type: 'none' })}
        />
      )}

      {dialog.type === 'assets' && (
        <ThemeAssetsDialog
          theme={dialog.theme}
          iconAssets={selectedPreviewIcons}
          cursorSchemeId={selectedCursorSchemeId}
          onClose={() => setDialog({ type: 'none' })}
        />
      )}

      {dialog.type === 'error' && (
        <ErrorMessageDialog
          title={dialog.title}
          message={dialog.message}
          onClose={() => setDialog({ type: 'none' })}
        />
      )}
    </ModalWindowHost>
  )
}

async function parseThemeFileFromBrowser(
  file: File,
  onParsed: (theme: DesktopThemeDefinition | null) => void,
  onError: () => void,
): Promise<void> {
  try {
    const content = await file.text()
    const parsed = parseWinThemeFile(content, file.name)
    onParsed(parsed ? parsed.theme : null)
  }
  catch {
    onError()
  }
}
