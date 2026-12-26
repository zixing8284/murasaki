import type { CSSProperties, DragEvent } from 'react'
import { LayerProvider } from '@murasaki-io/react98'
import { useRef, useState } from 'react'
import { useDesktopFiles } from '../contexts/desktop-files/hooks'
import { isSupportedDesktopMediaFile } from '../contexts/desktop-files/storage'
import { useProcessActions } from '../contexts/process/hooks'
import { ScreenBoundaryContext } from '../contexts/screen-boundary'
import { useContainScale } from '../hooks/use-contain-scale'
import { useCrtTuning } from '../hooks/use-crt-tuning'
import { useCustomWallpaperUrl } from '../hooks/use-custom-wallpaper-url'
import { useDesktopBgColor, useIconLabelBgColor } from '../hooks/use-desktop-colors'
import { useCrtEffect, useFillScreen, useGradientTitlebar, useMonitorFrame } from '../hooks/use-display-toggles'
import { useIsMobile } from '../hooks/use-is-mobile'
import { usePinchZoomPause } from '../hooks/use-pinch-zoom-pause'
import { SCREEN_SIZE_PRESETS, useScreenSize } from '../hooks/use-screen-size'
import { useShaderGlass } from '../hooks/use-shader-glass'
import { useCustomSystemColors } from '../hooks/use-system-theme'
import { useWallpaper } from '../hooks/use-wallpaper'
import { assetPath } from '../lib/asset-path'
import { applyCustomSystemColorsToDocument } from '../lib/desktop-themes'
import { useLayoutSync } from '../lib/react/use-sync'
import { isCustomWallpaperId } from '../lib/wallpaper-storage'
import { getWallpaperEntry } from '../lib/wallpapers'
import { CrtOverlay } from './crt-overlay'
import { Desktop } from './desktop/desktop'
import { getDesktopIconLabelColors } from './desktop/desktop-icon-colors'
import { ShellInputProvider } from './input/shell-input'
import { ShaderGlass, ShaderGlassSession } from './shader-glass'
import { StartMenu } from './start-menu/start-menu'
import { BootSequence } from './startup/boot-sequence'
import { StartupScreen } from './startup/startup-screen'
import { useStartupPreload } from './startup/use-startup-preload'
import { Taskbar } from './taskbar/taskbar'
import { WindowRenderer } from './window/renderer'

function hasFilePayload(dataTransfer: DataTransfer | null): boolean {
  if (!dataTransfer) {
    return false
  }

  for (let i = 0; i < dataTransfer.items.length; i += 1) {
    if (dataTransfer.items[i]?.kind === 'file') {
      return true
    }
  }

  for (let i = 0; i < dataTransfer.types.length; i += 1) {
    if (dataTransfer.types[i] === 'Files') {
      return true
    }
  }

  return false
}

function hasSupportedFiles(fileList: FileList | null): boolean {
  if (!fileList) {
    return false
  }

  return Array.from(fileList).some(isSupportedDesktopMediaFile)
}

function handleDragOver(event: DragEvent<HTMLDivElement>): void {
  if (!hasFilePayload(event.dataTransfer)) {
    return
  }

  event.preventDefault()
  event.dataTransfer.dropEffect = 'copy'
}

export function Shell(): React.ReactElement {
  const [showStartMenu, setShowStartMenu] = useState(false)
  const [isDragActive, setIsDragActive] = useState(false)
  const screenRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [shellInputRoot, setShellInputRoot] = useState<HTMLDivElement | null>(null)
  const startButtonRef = useRef<HTMLButtonElement>(null)
  const dragDepthRef = useRef(0)
  const [crtEnabled] = useCrtEffect()
  const [crtTuning] = useCrtTuning()

  usePinchZoomPause(crtEnabled)
  const [storedMonitorFrame] = useMonitorFrame()
  const shaderGlass = useShaderGlass(screenRef)
  const [gradientEnabled] = useGradientTitlebar()
  const isMobile = useIsMobile()
  const monitorFrame = !isMobile && storedMonitorFrame
  const [wallpaperSettings] = useWallpaper()
  const [desktopBgColor] = useDesktopBgColor()
  const [iconLabelBgColor] = useIconLabelBgColor()
  const [customSystemColors] = useCustomSystemColors()
  const [screenSize, setScreenSize] = useScreenSize()
  const [fillScreen] = useFillScreen()
  const effectiveFillScreen = fillScreen || isMobile

  useLayoutSync(customSystemColors, (colors) => {
    applyCustomSystemColorsToDocument(colors)
  })

  const { scale: screenScale, offsetX: screenOffsetX, offsetY: screenOffsetY, containerRef: screenFitRef } = useContainScale(
    screenSize.width,
    screenSize.height,
  )
  const wallpaperEntry = getWallpaperEntry(wallpaperSettings.id)
  const customWallpaperUrl = useCustomWallpaperUrl(wallpaperSettings.id)
  const { importFiles, loading: desktopFilesLoading } = useDesktopFiles()

  const { deactivateAll, minimizeAll, setContainer } = useProcessActions()

  const preload = useStartupPreload()
  const isBooted = preload.ready && !desktopFilesLoading

  const setContainerRef = (el: HTMLDivElement | null): void => {
    containerRef.current = el
    setContainer(el)
  }

  const setScreenRootRef = (el: HTMLDivElement | null): void => {
    screenRef.current = el
    setShellInputRoot(el)
  }

  const handleDesktopClick = (): void => {
    deactivateAll()
    setShowStartMenu(false)
  }

  const handleShowDesktop = (): void => {
    minimizeAll()
    setShowStartMenu(false)
  }

  const handleDragEnter = (event: DragEvent<HTMLDivElement>): void => {
    if (!hasFilePayload(event.dataTransfer)) {
      return
    }

    event.preventDefault()
    dragDepthRef.current += 1
    setIsDragActive(true)
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>): void => {
    if (!hasFilePayload(event.dataTransfer)) {
      return
    }

    event.preventDefault()
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
    if (dragDepthRef.current === 0) {
      setIsDragActive(false)
    }
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault()
    dragDepthRef.current = 0
    setIsDragActive(false)

    if (!hasSupportedFiles(event.dataTransfer.files)) {
      return
    }
    void importFiles(Array.from(event.dataTransfer.files))
  }

  const isCustom = isCustomWallpaperId(wallpaperSettings.id)
  const wallpaperSrc = isCustom ? customWallpaperUrl : wallpaperEntry?.src
  const isNoneWallpaper = wallpaperSettings.id === 'none'
  const iconLabelColors = getDesktopIconLabelColors(desktopBgColor, iconLabelBgColor, !isNoneWallpaper)
  const wallpaperBgClasses = wallpaperSrc
    ? wallpaperSettings.mode === 'stretch'
      ? 'bg-no-repeat bg-center bg-cover'
      : wallpaperSettings.mode === 'fill'
        ? 'bg-no-repeat bg-center bg-size-[100%_100%]'
        : wallpaperSettings.mode === 'centered'
          ? 'bg-no-repeat bg-center bg-contain'
          : 'bg-size-[initial] bg-repeat bg-center'
    : ''

  const screenStyle = {
    ...(isBooted
      ? { backgroundColor: desktopBgColor }
      : {}),
    ...(isBooted && wallpaperSrc
      ? { backgroundImage: `url(${isCustom
          ? wallpaperSrc
          : assetPath(wallpaperSrc)})` }
      : {}),
    '--desktop-icon-label-bg': iconLabelColors.background,
    '--desktop-icon-label-text': iconLabelColors.text,
  } as CSSProperties

  const aspect = screenSize.width / screenSize.height
  const pad = 'clamp(0.5rem,2.5vw,1.25rem)'
  const glassActive = shaderGlass.active

  const glassFitW = `min(calc((100vw - ${pad} * 2 - 0.75rem) / 2), calc((100vh - ${pad} * 2) * ${String(aspect)}))`
  const glassFitH = `min(calc((100vw - ${pad} * 2 - 0.75rem) / 2 / ${String(aspect)}), calc(100vh - ${pad} * 2))`

  const bezelSizeStyle: CSSProperties = !glassActive
    ? { width: screenSize.width, height: screenSize.height, aspectRatio: `${screenSize.width} / ${screenSize.height}` }
    : { width: glassFitW, height: glassFitH }

  const crtPanelSizeStyle: CSSProperties = { width: glassFitW, height: glassFitH }

  const alignmentWrapperClass = !monitorFrame
    ? 'relative size-full overflow-hidden'
    : (!glassActive
        ? 'contents'
        : 'flex items-center gap-3 max-h-full max-w-full')

  const bezelContainerClass = !monitorFrame
    ? 'absolute top-0 left-0 overflow-hidden'
    : `relative isolate box-border min-h-0 min-w-0 overflow-hidden bg-(--button-face) p-[clamp(20px,3.5vw,40px)] shadow-[2px_2px_0_1px_var(--button-dk-shadow)]${!glassActive
      ? ' max-h-full max-w-full'
      : ''}`

  const bezelContainerStyle: CSSProperties | undefined = monitorFrame
    ? {
        ...bezelSizeStyle,
        borderTop: '6px solid var(--button-hilight)',
        borderLeft: '6px solid var(--button-hilight)',
        borderRight: '6px solid var(--button-shadow)',
        borderBottom: '6px solid var(--button-shadow)',
        outline: '1px dotted var(--button-face)',
        outlineOffset: '-5px',
      }
    : effectiveFillScreen
      ? { width: '100%', height: '100%' }
      : {
          width: screenSize.width,
          height: screenSize.height,
          transform: `translate(${screenOffsetX}px, ${screenOffsetY}px) scale(${String(screenScale)})`,
          transformOrigin: '0 0',
        }

  const screenSurroundClass = monitorFrame
    ? 'relative z-1 size-full overflow-hidden bg-gray-950 p-[clamp(2px,0.4vw,4px)] shadow-[inset_0_0_24px_rgb(0_0_0/0.85)]'
    : isMobile
      ? 'relative z-1 size-full overflow-hidden'
      : 'size-full'

  const desktopContent = (
    <>
      {crtEnabled && <CrtOverlay settings={crtTuning} />}
      <div
        ref={setScreenRootRef}
        className={`relative z-0 flex size-full min-h-0 flex-col overflow-hidden${wallpaperBgClasses
          ? ` ${wallpaperBgClasses}`
          : ''}${gradientEnabled ? '' : ' [--gradient-active-title:var(--active-title)] [--gradient-inactive-title:var(--inactive-title)]'}`}
        style={screenStyle}
      >
        {!isBooted
          ? (
              <StartupScreen
                preload={preload}
                waitingForDesktopFiles={preload.ready && desktopFilesLoading}
              />
            )
          : (
              <LayerProvider>
                <BootSequence />
                <ShellInputProvider rootElement={shellInputRoot}>
                  <ScreenBoundaryContext value={screenRef}>
                    <div className="flex-1 overflow-hidden relative">
                      <div
                        className="h-full relative overflow-clip"
                        ref={setContainerRef}
                        onPointerDown={handleDesktopClick}
                        onDragEnter={handleDragEnter}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                      >
                        {!isMobile && <Desktop />}

                        {isDragActive && (
                          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/30 pointer-events-none">
                            <div className="px-4 py-2 text-[11px] text-(--button-text) bg-(--button-face) shadow-(--shadow-raised)">
                              Drop audio or video files to add them to the desktop
                            </div>
                          </div>
                        )}

                        <WindowRenderer />
                      </div>
                    </div>

                    {showStartMenu && (
                      <StartMenu
                        anchorRef={startButtonRef}
                        screenRef={screenRef}
                        onClose={() => setShowStartMenu(false)}
                        isMobile={isMobile}
                      />
                    )}

                    <Taskbar
                      startButtonRef={startButtonRef}
                      showStartMenu={showStartMenu}
                      onStartMenuToggle={() => setShowStartMenu(!showStartMenu)}
                      onShowDesktop={handleShowDesktop}
                      isMobile={isMobile}
                    />
                  </ScreenBoundaryContext>
                </ShellInputProvider>
              </LayerProvider>
            )}
      </div>
    </>
  )

  return (
    <div
      className={`flex ${isMobile ? 'h-dvh' : 'h-screen'} w-full bg-[#20242c] ${effectiveFillScreen ? 'p-0' : 'p-[clamp(0.5rem,2.5vw,1.25rem)]'} select-none selection:bg-(--hilight) selection:text-(--hilight-text) items-center justify-center overflow-hidden`}
      style={
        isMobile
          ? {
              paddingTop: 'env(safe-area-inset-top)',
              paddingBottom: 'env(safe-area-inset-bottom)',
            }
          : undefined
      }
    >
      <div ref={screenFitRef} className={alignmentWrapperClass}>
        <div className={bezelContainerClass} style={bezelContainerStyle}>
          <div className={screenSurroundClass}>
            {desktopContent}
          </div>

          {monitorFrame && (
            <>
              <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ outline: '1px dotted var(--button-face)' }} />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute z-2"
                style={{
                  inset: 'clamp(18px,3.3vw,38px)',
                  borderTop: '2px solid var(--button-shadow)',
                  borderLeft: '2px solid var(--button-shadow)',
                  borderBottom: '2px solid var(--button-hilight)',
                  borderRight: '2px solid var(--button-hilight)',
                }}
              />

              <div className="absolute bottom-2 left-3 z-10 flex items-center gap-1">
                <select
                  className="cursor-pointer appearance-none bg-(--button-face) px-1.5 py-0.5 text-[10px] text-(--button-text) shadow-(--shadow-raised)"
                  value={`${screenSize.width}x${screenSize.height}`}
                  onChange={(e) => {
                    const preset = SCREEN_SIZE_PRESETS.find(p => `${p.width}x${p.height}` === e.target.value)
                    if (preset)
                      setScreenSize({ width: preset.width, height: preset.height })
                  }}
                >
                  {SCREEN_SIZE_PRESETS.map(preset => (
                    <option key={`${preset.width}x${preset.height}`} value={`${preset.width}x${preset.height}`}>
                      {preset.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!shaderGlass.supported}
                  title={
                    shaderGlass.supported
                      ? 'Show a live CRT-shaded view beside the monitor'
                      : 'Requires Chrome 104+ (Region Capture)'
                  }
                  className="cursor-pointer bg-(--button-face) px-1.5 py-0.5 text-[10px] text-(--button-text) disabled:cursor-not-allowed disabled:opacity-50"
                  style={{
                    boxShadow: shaderGlass.active ? 'var(--shadow-sunken)' : 'var(--shadow-raised)',
                  }}
                  onClick={() => {
                    if (shaderGlass.active)
                      shaderGlass.stop()
                    else
                      void shaderGlass.start()
                  }}
                >
                  {shaderGlass.active ? 'Exit CRT Glass' : 'CRT Glass'}
                </button>
              </div>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 right-5 inline-block h-2 w-5"
                style={{
                  borderTop: '3px solid #4d9046',
                  borderBottom: '3px solid #07ff00',
                }}
              />
            </>
          )}
        </div>

        {monitorFrame && shaderGlass.active && shaderGlass.stream && (
          <div
            className="relative overflow-hidden bg-black shadow-[inset_0_0_24px_rgb(0_0_0/0.85)]"
            style={crtPanelSizeStyle}
          >
            <ShaderGlassSession onEnd={shaderGlass.stop} />
            <ShaderGlass stream={shaderGlass.stream} settings={crtTuning} />
          </div>
        )}
      </div>
    </div>
  )
}
