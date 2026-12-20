import type { ReactNode, Ref } from 'react'
import type { ProcessWindowPosition } from '../../contexts/process/types'
import {
  Window,
  WindowButtons,
  WindowCloseButton,
  WindowContent,
  WindowFrame,
  WindowMaximizeButton,
  WindowMinimizeButton,
  WindowPortal,
  WindowResizeGrip,
  WindowTitle,
  WindowTitleBar,
} from '@murasaki-io/react98'
import { useRef, useState } from 'react'
import { useProcess, useProcessActions, useProcesses } from '../../contexts/process/hooks'
import { assetPath } from '../../lib/asset-path'
import { useLayoutSync } from '../../lib/react/use-sync'
import { AppIcon } from '../app-icon'

export interface BaseWindowProps {
  windowId: string
  children: ReactNode
  className?: string
  contentClassName?: string
  titleIcon?: ReactNode
  disableMaximize?: boolean
  disableMinimize?: boolean
  disableResize?: boolean
  isMobile?: boolean
  mobileVisible?: boolean
  defaultSize?: { width?: number, height?: number }
  defaultPosition?: ProcessWindowPosition
  autoSize?: boolean
  contentSize?: { width: number, height: number } | null
  sizeOverride?: { width: number, height: number } | null
  onAutoFit?: (dims: { width: number, height: number }) => void
  isInteracting?: boolean
  loadingCursor?: boolean
  frameRef?: Ref<HTMLDivElement>
  dragRef?: Ref<HTMLDivElement>
  resizeRef?: Ref<HTMLDivElement>
}

function clampInitialPosition(value: number | string | undefined, size: number | undefined): number | string | undefined {
  if (value === undefined || size === undefined)
    return value

  const length = typeof value === 'number'
    ? `${value}px`
    : value
  return `clamp(0px, round(${length}, 1px), max(0px, calc(100% - ${String(size)}px)))`
}

export function BaseWindow({
  windowId,
  children,
  className,
  contentClassName,
  titleIcon,
  disableMaximize = false,
  disableMinimize = false,
  disableResize = false,
  isMobile = false,
  mobileVisible = true,
  defaultSize,
  defaultPosition,
  autoSize = false,
  contentSize = null,
  sizeOverride = null,
  onAutoFit,
  isInteracting = false,
  loadingCursor = false,
  frameRef,
  dragRef,
  resizeRef,
}: BaseWindowProps): React.ReactElement | null {
  const win = useProcess(windowId)
  const actions = useProcessActions()
  const { processes, container } = useProcesses()
  const portalContainer = processes[windowId]?.componentWindow ?? container

  const contentRef = useRef<HTMLDivElement | null>(null)
  const [autoDims, setAutoDims] = useState<{ width: number, height: number } | null>(null)
  const contentWidth = contentSize?.width
  const contentHeight = contentSize?.height
  const autoFitKey = autoSize && contentWidth != null && contentHeight != null
    ? `${contentWidth}x${contentHeight}`
    : null
  useLayoutSync(autoFitKey, (key) => {
    if (key === null || contentWidth == null || contentHeight == null)
      return
    const contentEl = contentRef.current
    const frameEl = contentEl?.parentElement
    if (!contentEl || !frameEl)
      return
    const chromeW = frameEl.offsetWidth - contentEl.offsetWidth
    const chromeH = frameEl.offsetHeight - contentEl.offsetHeight
    const dims = { width: contentWidth + chromeW, height: contentHeight + chromeH }
    setAutoDims(dims)
    onAutoFit?.(dims)
  })

  if (!win)
    return null

  const { process: proc, isActive, zIndex } = win

  const effectiveAutoDims = autoSize && contentWidth != null && contentHeight != null
    ? autoDims
    : null
  const autoWidth = effectiveAutoDims
    ? effectiveAutoDims.width
    : defaultSize?.width
  const autoHeight = effectiveAutoDims
    ? effectiveAutoDims.height
    : defaultSize?.height
  const effectiveWidth = sizeOverride?.width ?? autoWidth
  const effectiveHeight = sizeOverride?.height ?? autoHeight
  const mobileFullscreen = isMobile && isActive && !proc.minimized
  const hideForMobile = isMobile && !mobileVisible

  const defaultIcon = proc.icon
    ? <img src={assetPath(proc.icon.sm)} alt="" className="size-4 pixelated shrink-0" draggable={false} />
    : <AppIcon appId={proc.appId} size="sm" />

  return (
    <Window active={isActive} minimized={proc.minimized} positioning="absolute" maximizable={!disableMaximize}>
      <WindowPortal container={portalContainer}>
        <WindowFrame
          ref={frameRef}
          data-window-frame=""
          data-system-cursor={loadingCursor ? 'working' : undefined}
          className={`max-w-full max-h-full ${hideForMobile ? 'hidden' : ''}${mobileFullscreen ? 'rounded-none border-none shadow-none' : ''}${(isInteracting && !proc.maximized && !mobileFullscreen)
            ? 'bg-transparent! shadow-[inset_-2px_-2px_0_var(--button-shadow),inset_2px_2px_0_var(--button-shadow)]! outline-1 outline-dotted outline-(--button-shadow) *:opacity-0 *:pointer-events-none'
            : ''}${autoSize ? ' min-w-0! min-h-0!' : ''} ${className ?? ''}`}
          style={{
            zIndex,
            width: mobileFullscreen ? '100%' : effectiveWidth,
            height: mobileFullscreen ? '100%' : effectiveHeight,
            top: mobileFullscreen
              ? 0
              : clampInitialPosition(defaultPosition?.top, effectiveHeight),
            right: mobileFullscreen ? 0 : defaultPosition?.right,
            bottom: mobileFullscreen ? 0 : defaultPosition?.bottom,
            left: mobileFullscreen
              ? 0
              : clampInitialPosition(defaultPosition?.left, effectiveWidth),
          }}
          onPointerDown={(e) => {
            e.stopPropagation()
            actions.activate(windowId)
          }}
        >
          <WindowTitleBar
            ref={dragRef}
            className="touch-none pointer-coarse:h-6"
            onDoubleClick={disableMaximize
              ? undefined
              : () => actions.toggleMaximize(windowId)}
          >
            <WindowTitle icon={titleIcon ?? defaultIcon}>{proc.title}</WindowTitle>
            <WindowButtons>
              {!disableMinimize && <WindowMinimizeButton onClick={() => actions.minimize(windowId)} />}
              {!disableMaximize && (
                <WindowMaximizeButton
                  onClick={() => actions.toggleMaximize(windowId)}
                />
              )}
              <WindowCloseButton onClick={() => actions.close(windowId)} />
            </WindowButtons>
          </WindowTitleBar>
          <WindowContent ref={contentRef} className={contentClassName}>{children}</WindowContent>
          <div aria-hidden="true" data-window-grip-space="" className="hidden h-3.5 shrink-0" />
          {!mobileFullscreen && !disableResize && <WindowResizeGrip ref={resizeRef} />}
        </WindowFrame>
      </WindowPortal>
    </Window>
  )
}
