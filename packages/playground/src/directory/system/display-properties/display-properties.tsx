import type { Dispatch, SetStateAction } from 'react'
import type { ProcessComponentProps } from '../../../contexts/process/types'
import type { WallpaperImageEntry } from '../../../lib/wallpaper-storage'
import type { WallpaperSettings } from '../../../lib/wallpapers'
import type { AppearanceSelection } from './form-state'
import { Button, Tab, TabList, Tabs, useTheme } from '@murasaki-io/react98'
import { useReducer, useState } from 'react'
import { useProcessActions } from '../../../contexts/process/hooks'
import { areCrtTuningSettingsEqual, useCrtTuning } from '../../../hooks/use-crt-tuning'
import { useDesktopBgColor, useIconLabelBgColor } from '../../../hooks/use-desktop-colors'
import { useDesktopIconAssets } from '../../../hooks/use-desktop-icons'
import { useCrtEffect, useFillScreen, useGradientTitlebar, useMonitorFrame } from '../../../hooks/use-display-toggles'
import { useIsMobile } from '../../../hooks/use-is-mobile'
import { useActiveDesktopThemeId, useCustomSystemColors, useCustomSystemColorsLabel } from '../../../hooks/use-system-theme'
import { areWallpaperSettingsEqual, useWallpaper } from '../../../hooks/use-wallpaper'
import { getAppearanceSchemeDesktopColor } from '../../../lib/desktop-themes'
import { useMountEffect } from '../../../lib/react/use-mount-effect'
import { listWallpaperImages } from '../../../lib/wallpaper-storage'
import { ModalWindowHost } from '../../../shell/window/modal-window-host'
import { AppearanceTab } from './appearance-tab'
import { EffectsTab } from './effects-tab'
import { displayFormReducer, INITIAL_DISPLAY_FORM_STATE } from './form-state'
import { WallpaperTab } from './wallpaper-tab'

function areAppearanceSelectionsEqual(a: AppearanceSelection, b: AppearanceSelection): boolean {
  if (a.kind === 'built-in' && b.kind === 'built-in')
    return a.themeId === b.themeId
  if (a.kind === 'custom' && b.kind === 'custom')
    return a.label === b.label && a.colors.buttonFace === b.colors.buttonFace && a.colors.activeTitle === b.colors.activeTitle && a.colors.background === b.colors.background
  return false
}

export function DisplayProperties({ windowId }: ProcessComponentProps): React.ReactElement | null {
  const { themeId: currentThemeId, setTheme } = useTheme()
  const actions = useProcessActions()
  const [currentCrtEnabled, setCrtEnabled] = useCrtEffect()
  const [currentCrtTuning, setCrtTuning] = useCrtTuning()
  const [currentMonitorFrame, setMonitorFrame] = useMonitorFrame()
  const isMobile = useIsMobile()
  const [currentFillScreen, setFillScreen] = useFillScreen()
  const [currentGradientEnabled, setGradientEnabled] = useGradientTitlebar()
  const [currentWallpaper, setWallpaper] = useWallpaper()
  const [currentDesktopBgColor, setDesktopBgColor] = useDesktopBgColor()
  const [currentIconLabelBgColor, setIconLabelBgColor] = useIconLabelBgColor()
  const [currentCustomColors, setCustomSystemColors] = useCustomSystemColors()
  const [currentCustomColorsLabel, setCustomSystemColorsLabel] = useCustomSystemColorsLabel()
  const [, setActiveDesktopThemeId] = useActiveDesktopThemeId()
  const desktopIconAssets = useDesktopIconAssets()

  const [form, dispatch] = useReducer(displayFormReducer, INITIAL_DISPLAY_FORM_STATE)
  const [customWallpapers, setCustomWallpapers]: [WallpaperImageEntry[], Dispatch<SetStateAction<WallpaperImageEntry[]>>] = useState([])

  useMountEffect(() => {
    let active = true
    listWallpaperImages()
      .then((entries) => {
        if (active)
          setCustomWallpapers(entries)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  })

  const committedAppearance = currentCustomColors
    ? { kind: 'custom' as const, colors: currentCustomColors, label: currentCustomColorsLabel || 'Custom' }
    : { kind: 'built-in' as const, themeId: currentThemeId }

  const selectedAppearance = form.draftAppearance ?? committedAppearance
  const selectedWallpaper = form.draftWallpaper ?? currentWallpaper
  const selectedDesktopBgColor = form.draftDesktopBgColor ?? currentDesktopBgColor
  const selectedIconLabelBgColor = form.draftIconLabelBgColor ?? currentIconLabelBgColor

  const hasCrtPending = (form.baselines.crtEnabled !== null && currentCrtEnabled !== form.baselines.crtEnabled)
    || (form.baselines.crtTuning !== null && !areCrtTuningSettingsEqual(currentCrtTuning, form.baselines.crtTuning))
    || (form.baselines.monitorFrame !== null && currentMonitorFrame !== form.baselines.monitorFrame)
    || (form.baselines.fillScreen !== null && currentFillScreen !== form.baselines.fillScreen)
    || (form.baselines.gradientEnabled !== null && currentGradientEnabled !== form.baselines.gradientEnabled)

  const hasPendingChanges = form.draftAppearance !== null
    || form.draftWallpaper !== null
    || form.draftDesktopBgColor !== null
    || form.draftIconLabelBgColor !== null
    || hasCrtPending

  const applySettings = (): void => {
    let modifiedDesktopAppearance = false

    if (form.draftAppearance !== null) {
      modifiedDesktopAppearance = true
      if (form.draftAppearance.kind === 'built-in') {
        setTheme(form.draftAppearance.themeId)
        setCustomSystemColors(null)
        setCustomSystemColorsLabel(null)
        if (form.draftDesktopBgColor === null) {
          const schemeBgColor = getAppearanceSchemeDesktopColor(form.draftAppearance.themeId)
          setDesktopBgColor(schemeBgColor)
          setIconLabelBgColor(schemeBgColor)
        }
      }
      else {
        setTheme('windows-standard')
        setCustomSystemColors(form.draftAppearance.colors)
        setCustomSystemColorsLabel(form.draftAppearance.label)
        if (form.draftDesktopBgColor === null) {
          setDesktopBgColor(form.draftAppearance.colors.background)
          setIconLabelBgColor(form.draftAppearance.colors.background)
        }
      }
    }

    if (form.draftWallpaper !== null) {
      if (!areWallpaperSettingsEqual(form.draftWallpaper, currentWallpaper))
        modifiedDesktopAppearance = true
      setWallpaper(form.draftWallpaper)
    }

    if (form.draftDesktopBgColor !== null) {
      modifiedDesktopAppearance = true
      setDesktopBgColor(form.draftDesktopBgColor)
    }

    if (form.draftIconLabelBgColor !== null) {
      modifiedDesktopAppearance = true
      setIconLabelBgColor(form.draftIconLabelBgColor)
    }

    if (modifiedDesktopAppearance) {
      setActiveDesktopThemeId(null)
    }

    dispatch({ type: 'COMMIT_ALL' })
  }

  const handleOk = (): void => {
    applySettings()
    actions.close(windowId)
  }

  const handleCancel = (): void => {
    if (form.baselines.crtEnabled !== null && currentCrtEnabled !== form.baselines.crtEnabled) {
      setCrtEnabled(form.baselines.crtEnabled)
    }
    if (form.baselines.crtTuning !== null && !areCrtTuningSettingsEqual(currentCrtTuning, form.baselines.crtTuning)) {
      setCrtTuning(form.baselines.crtTuning)
    }
    if (form.baselines.monitorFrame !== null && currentMonitorFrame !== form.baselines.monitorFrame) {
      setMonitorFrame(form.baselines.monitorFrame)
    }
    if (form.baselines.fillScreen !== null && currentFillScreen !== form.baselines.fillScreen) {
      setFillScreen(form.baselines.fillScreen)
    }
    if (form.baselines.gradientEnabled !== null && currentGradientEnabled !== form.baselines.gradientEnabled) {
      setGradientEnabled(form.baselines.gradientEnabled)
    }
    if (form.draftDesktopBgColorOriginal !== null) {
      setDesktopBgColor(form.draftDesktopBgColorOriginal)
    }
    if (form.draftIconLabelBgColorOriginal !== null) {
      setIconLabelBgColor(form.draftIconLabelBgColorOriginal)
    }
    actions.close(windowId)
  }

  function handleSelectedWallpaperChange(next: WallpaperSettings): void {
    dispatch({
      type: 'SET_DRAFT_WALLPAPER',
      value: areWallpaperSettingsEqual(next, currentWallpaper)
        ? null
        : next,
    })
  }

  function handleDesktopBgColorChange(nextColor: string): void {
    dispatch({ type: 'SET_DRAFT_DESKTOP_BG_COLOR', value: nextColor, originalCurrent: currentDesktopBgColor })
    setDesktopBgColor(nextColor)
  }

  function handleDesktopBgColorInput(nextColor: string): void {
    dispatch({ type: 'SET_DRAFT_DESKTOP_BG_COLOR', value: nextColor, originalCurrent: currentDesktopBgColor })
    setDesktopBgColor(nextColor)
  }

  function handleDesktopBgColorCancel(revertTo: string): void {
    dispatch({ type: 'REVERT_DRAFT_DESKTOP_BG_COLOR', revertTo })
    setDesktopBgColor(revertTo)
  }

  function handleIconLabelBgColorChange(nextColor: string): void {
    dispatch({ type: 'SET_DRAFT_ICON_LABEL_BG_COLOR', value: nextColor, originalCurrent: currentIconLabelBgColor })
    setIconLabelBgColor(nextColor)
  }

  function handleIconLabelBgColorInput(nextColor: string): void {
    dispatch({ type: 'SET_DRAFT_ICON_LABEL_BG_COLOR', value: nextColor, originalCurrent: currentIconLabelBgColor })
    setIconLabelBgColor(nextColor)
  }

  function handleIconLabelBgColorCancel(revertTo: string): void {
    dispatch({ type: 'REVERT_DRAFT_ICON_LABEL_BG_COLOR', revertTo })
    setIconLabelBgColor(revertTo)
  }

  function handleCrtEnabledChange(next: boolean): void {
    dispatch({ type: 'CAPTURE_CRT_ENABLED_BASELINE', value: currentCrtEnabled })
    setCrtEnabled(next)
  }

  function handleCrtTuningChange(next: typeof currentCrtTuning): void {
    dispatch({ type: 'CAPTURE_CRT_TUNING_BASELINE', value: currentCrtTuning })
    setCrtTuning(next)
  }

  function handleMonitorFrameChange(next: boolean): void {
    dispatch({ type: 'CAPTURE_MONITOR_FRAME_BASELINE', value: currentMonitorFrame })
    setMonitorFrame(next)
  }

  function handleFillScreenChange(next: boolean): void {
    dispatch({ type: 'CAPTURE_FILL_SCREEN_BASELINE', value: currentFillScreen })
    setFillScreen(next)
  }

  function handleGradientEnabledChange(next: boolean): void {
    dispatch({ type: 'CAPTURE_GRADIENT_ENABLED_BASELINE', value: currentGradientEnabled })
    setGradientEnabled(next)
  }

  return (
    <ModalWindowHost windowId={windowId}>
      <div className="flex h-full min-h-0 flex-col gap-3">
        <Tabs defaultValue="wallpaper" className="min-h-0 w-full flex-1" keepMounted>
          <TabList>
            <Tab value="wallpaper">Background</Tab>
            <Tab value="appearance">Appearance</Tab>
            <Tab value="effects">Effects</Tab>
          </TabList>

          <WallpaperTab
            selectedWallpaper={selectedWallpaper}
            onSelectedWallpaperChange={handleSelectedWallpaperChange}
            selectedDesktopBgColor={selectedDesktopBgColor}
            onDesktopBgColorChange={handleDesktopBgColorChange}
            onDesktopBgColorInput={handleDesktopBgColorInput}
            onDesktopBgColorCancel={handleDesktopBgColorCancel}
            selectedIconLabelBgColor={selectedIconLabelBgColor}
            onIconLabelBgColorChange={handleIconLabelBgColorChange}
            onIconLabelBgColorInput={handleIconLabelBgColorInput}
            onIconLabelBgColorCancel={handleIconLabelBgColorCancel}
            customWallpapers={customWallpapers}
            onCustomWallpaperAdd={entry => setCustomWallpapers(prev => [...prev, entry])}
          />

          <AppearanceTab
            selectedAppearance={selectedAppearance}
            onSelectedAppearanceChange={value => dispatch({
              type: 'SET_DRAFT_APPEARANCE',
              value: areAppearanceSelectionsEqual(value, committedAppearance)
                ? null
                : value,
            })}
            currentGradientEnabled={currentGradientEnabled}
            desktopIconAssets={desktopIconAssets}
          />

          <EffectsTab
            canUseMonitorFrame={!isMobile}
            canToggleFillScreen={!isMobile}
            currentMonitorFrame={currentMonitorFrame}
            onMonitorFrameChange={handleMonitorFrameChange}
            currentFillScreen={currentFillScreen}
            onFillScreenChange={handleFillScreenChange}
            currentCrtEnabled={currentCrtEnabled}
            onCrtEnabledChange={handleCrtEnabledChange}
            currentCrtTuning={currentCrtTuning}
            onCrtTuningChange={handleCrtTuningChange}
            currentGradientEnabled={currentGradientEnabled}
            onGradientEnabledChange={handleGradientEnabledChange}
          />
        </Tabs>

        <div className="flex justify-end gap-(--grouped-button-spacing)">
          <Button onClick={handleOk} className="min-w-18.75">OK</Button>
          <Button onClick={handleCancel} className="min-w-18.75">Cancel</Button>
          <Button
            onClick={applySettings}
            className="min-w-18.75"
            disabled={!hasPendingChanges}
          >
            Apply
          </Button>
        </div>
      </div>
    </ModalWindowHost>
  )
}
