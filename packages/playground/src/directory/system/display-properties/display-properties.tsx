import type { ProcessComponentProps } from '../../../contexts/process/types'
import type { WallpaperSettings } from '../../../lib/wallpapers'
import { Button, Tab, TabList, Tabs, useTheme } from '@murasaki-io/react98'
import { useEffect, useReducer } from 'react'
import { useProcessActions } from '../../../contexts/process/hooks'
import { useCrtEffect } from '../../../hooks/use-crt-effect'
import { areCrtTuningSettingsEqual, useCrtTuning } from '../../../hooks/use-crt-tuning'
import { useDesktopBgColor } from '../../../hooks/use-desktop-bg-color'
import { useFillScreen } from '../../../hooks/use-fill-screen'
import { useGradientTitlebar } from '../../../hooks/use-gradient-titlebar'
import { useIconLabelBgColor } from '../../../hooks/use-icon-label-bg-color'
import { useIsMobile } from '../../../hooks/use-is-mobile'
import { useMonitorFrame } from '../../../hooks/use-monitor-frame'
import { areWallpaperSettingsEqual, useWallpaper } from '../../../hooks/use-wallpaper'
import { listWallpaperImages } from '../../../lib/wallpaper-storage'
import { ModalWindowHost } from '../../../shell/window/modal-window-host'
import { AppearanceTab } from './appearance-tab'
import { formReducer } from './form-state'
import { ThemeTab } from './theme-tab'
import { WallpaperTab } from './wallpaper-tab'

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

  const [form, dispatch] = useReducer(formReducer, {
    selectedTheme: currentThemeId,
    committedCrtEnabled: currentCrtEnabled,
    committedCrtTuning: currentCrtTuning,
    committedMonitorFrame: currentMonitorFrame,
    committedFillScreen: currentFillScreen,
    committedGradientEnabled: currentGradientEnabled,
    selectedWallpaper: currentWallpaper,
    selectedDesktopBgColor: currentDesktopBgColor,
    selectedIconLabelBgColor: currentIconLabelBgColor,
    committedWallpaper: currentWallpaper,
    committedDesktopBgColor: currentDesktopBgColor,
    committedIconLabelBgColor: currentIconLabelBgColor,
    customWallpapers: [],
  })

  useEffect(() => {
    let active = true
    listWallpaperImages()
      .then((entries) => {
        if (active)
          dispatch({ type: 'SET_CUSTOM_WALLPAPERS', value: entries })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  // CRT/gradient are applied immediately for live preview; only theme is deferred.
  const hasPendingChanges = form.selectedTheme !== currentThemeId
    || currentCrtEnabled !== form.committedCrtEnabled
    || !areCrtTuningSettingsEqual(currentCrtTuning, form.committedCrtTuning)
    || currentMonitorFrame !== form.committedMonitorFrame
    || currentFillScreen !== form.committedFillScreen
    || currentGradientEnabled !== form.committedGradientEnabled
    || !areWallpaperSettingsEqual(form.selectedWallpaper, form.committedWallpaper)
    || form.selectedDesktopBgColor !== form.committedDesktopBgColor
    || form.selectedIconLabelBgColor !== form.committedIconLabelBgColor

  const applySettings = (): void => {
    if (form.selectedTheme !== currentThemeId) {
      setTheme(form.selectedTheme)
    }
    // CRT/gradient stay live; wallpaper and colors are committed from the staged form values.
    dispatch({ type: 'SET_COMMITTED_CRT_ENABLED', value: currentCrtEnabled })
    dispatch({ type: 'SET_COMMITTED_CRT_TUNING', value: currentCrtTuning })
    dispatch({ type: 'SET_COMMITTED_MONITOR_FRAME', value: currentMonitorFrame })
    dispatch({ type: 'SET_COMMITTED_FILL_SCREEN', value: currentFillScreen })
    dispatch({ type: 'SET_COMMITTED_GRADIENT_ENABLED', value: currentGradientEnabled })
    setWallpaper(form.selectedWallpaper)
    setDesktopBgColor(form.selectedDesktopBgColor)
    setIconLabelBgColor(form.selectedIconLabelBgColor)
    dispatch({ type: 'SET_COMMITTED_WALLPAPER', value: form.selectedWallpaper })
    dispatch({ type: 'SET_COMMITTED_DESKTOP_BG_COLOR', value: form.selectedDesktopBgColor })
    dispatch({ type: 'SET_COMMITTED_ICON_LABEL_BG_COLOR', value: form.selectedIconLabelBgColor })
  }

  const handleOk = (): void => {
    applySettings()
    actions.close(windowId)
  }

  const handleCancel = (): void => {
    // Revert any live-previewed changes that were never applied.
    if (currentCrtEnabled !== form.committedCrtEnabled) {
      setCrtEnabled(form.committedCrtEnabled)
    }
    if (!areCrtTuningSettingsEqual(currentCrtTuning, form.committedCrtTuning)) {
      setCrtTuning(form.committedCrtTuning)
    }
    if (currentMonitorFrame !== form.committedMonitorFrame) {
      setMonitorFrame(form.committedMonitorFrame)
    }
    if (currentFillScreen !== form.committedFillScreen) {
      setFillScreen(form.committedFillScreen)
    }
    if (currentGradientEnabled !== form.committedGradientEnabled) {
      setGradientEnabled(form.committedGradientEnabled)
    }
    if (!areWallpaperSettingsEqual(form.selectedWallpaper, form.committedWallpaper)) {
      setWallpaper(form.committedWallpaper)
    }
    if (form.selectedDesktopBgColor !== form.committedDesktopBgColor) {
      setDesktopBgColor(form.committedDesktopBgColor)
    }
    if (form.selectedIconLabelBgColor !== form.committedIconLabelBgColor) {
      setIconLabelBgColor(form.committedIconLabelBgColor)
    }
    actions.close(windowId)
  }

  function handleSelectedWallpaperChange(next: WallpaperSettings): void {
    dispatch({ type: 'SET_SELECTED_WALLPAPER', value: next })
  }

  function handleDesktopBgColorChange(nextColor: string): void {
    dispatch({ type: 'SET_SELECTED_DESKTOP_BG_COLOR', value: nextColor })
    setDesktopBgColor(nextColor)
  }

  function handleDesktopBgColorInput(nextColor: string): void {
    setDesktopBgColor(nextColor)
  }

  function handleIconLabelBgColorChange(nextColor: string): void {
    dispatch({ type: 'SET_SELECTED_ICON_LABEL_BG_COLOR', value: nextColor })
    setIconLabelBgColor(nextColor)
  }

  function handleIconLabelBgColorInput(nextColor: string): void {
    setIconLabelBgColor(nextColor)
  }

  return (
    <ModalWindowHost windowId={windowId}>
      <div className="flex h-full min-h-0 flex-col gap-3">
        <Tabs defaultValue="theme" className="min-h-0 w-full flex-1" keepMounted>
          <TabList>
            <Tab value="theme">Theme</Tab>
            <Tab value="wallpaper">Wallpaper</Tab>
            <Tab value="appearance">Appearance</Tab>
          </TabList>

          <ThemeTab
            selectedTheme={form.selectedTheme}
            onSelectedThemeChange={value => dispatch({ type: 'SET_SELECTED_THEME', value })}
            currentGradientEnabled={currentGradientEnabled}
          />

          <WallpaperTab
            selectedWallpaper={form.selectedWallpaper}
            onSelectedWallpaperChange={handleSelectedWallpaperChange}
            selectedDesktopBgColor={form.selectedDesktopBgColor}
            onDesktopBgColorChange={handleDesktopBgColorChange}
            onDesktopBgColorInput={handleDesktopBgColorInput}
            selectedIconLabelBgColor={form.selectedIconLabelBgColor}
            onIconLabelBgColorChange={handleIconLabelBgColorChange}
            onIconLabelBgColorInput={handleIconLabelBgColorInput}
            customWallpapers={form.customWallpapers}
            onCustomWallpaperAdd={entry => dispatch({ type: 'ADD_CUSTOM_WALLPAPER', value: entry })}
          />

          <AppearanceTab
            canUseMonitorFrame={!isMobile}
            canToggleFillScreen={!isMobile}
            currentMonitorFrame={currentMonitorFrame}
            onMonitorFrameChange={setMonitorFrame}
            currentFillScreen={currentFillScreen}
            onFillScreenChange={setFillScreen}
            currentCrtEnabled={currentCrtEnabled}
            onCrtEnabledChange={setCrtEnabled}
            currentCrtTuning={currentCrtTuning}
            onCrtTuningChange={setCrtTuning}
            currentGradientEnabled={currentGradientEnabled}
            onGradientEnabledChange={setGradientEnabled}
          />
        </Tabs>

        <div className="flex justify-end gap-(--grouped-button-spacing)">
          <Button onClick={handleOk} className="min-w-18.75">Apply and close</Button>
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
