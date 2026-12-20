import type { ReactNode } from 'react'
import type { AppId } from '../../contexts/process/directory'
import type { ProcessWindowPosition } from '../../contexts/process/types'
import { useRef, useState } from 'react'
import directory from '../../contexts/process/directory'
import { useProcessActions, useProcesses } from '../../contexts/process/hooks'
import { useShellWindowInteraction } from '../input/use-shell-window-interaction'
import { BaseWindow } from './base-window'
import { readWindowPosition, writeWindowPosition } from './window-position-persistence'

interface RndWindowProps {
  windowId: string
  children: ReactNode
  className?: string
  contentClassName?: string
  titleIcon?: ReactNode
  disableMaximize?: boolean
  disableMinimize?: boolean
  disableResize?: boolean
  autoSize?: boolean
  contentSize?: { width: number, height: number } | null
  loadingCursor?: boolean
  onDragChange?: (dragging: boolean) => void
  onResizeChange?: (resizing: boolean) => void
  isMobile?: boolean
  mobileVisible?: boolean
}

export function RndWindow({
  windowId,
  children,
  className,
  contentClassName,
  titleIcon,
  disableMaximize = false,
  disableMinimize = false,
  disableResize = false,
  autoSize = false,
  contentSize = null,
  loadingCursor = false,
  onDragChange,
  onResizeChange,
  isMobile = false,
  mobileVisible = true,
}: RndWindowProps): React.ReactElement | null {
  const { processes, container } = useProcesses()
  const actions = useProcessActions()
  const portalContainer = processes[windowId]?.componentWindow ?? container
  const appId = processes[windowId]?.appId as AppId | undefined
  const entry = appId ? directory[appId] : undefined
  const defaultSize = entry?.defaultSize
  const defaultPosition = entry?.defaultPosition

  const [initialStoredPosition] = useState<{ left: number, top: number } | null>(
    () => (appId && entry?.singleton !== false)
      ? readWindowPosition(appId)
      : null,
  )

  const [fitSize, setFitSize] = useState<{ width: number, height: number } | null>(null)
  const [manualSize, setManualSize] = useState<{ width: number, height: number } | null>(null)

  const frameRef = useRef<HTMLDivElement | null>(null)

  const cascadePosition: ProcessWindowPosition | undefined = (() => {
    if (!appId || !defaultPosition || entry?.singleton !== false)
      return defaultPosition

    const pids = Object.keys(processes)
    const sameAppPids = pids.filter(pid => processes[pid]?.appId === appId)
    const index = sameAppPids.indexOf(windowId)
    if (index <= 0)
      return defaultPosition

    const offset = index * 30
    return {
      top: `calc(${defaultPosition.top ?? '0px'} + ${offset}px)`,
      left: `calc(${defaultPosition.left ?? '0px'} + ${offset}px)`,
    }
  })()

  const resolvedDefaultPosition: ProcessWindowPosition | undefined = initialStoredPosition
    ? { top: initialStoredPosition.top, left: initialStoredPosition.left }
    : cascadePosition

  const handleDragChange = (isDragging: boolean): void => {
    if (!isDragging && appId && entry?.singleton !== false) {
      const frameEl = frameRef.current
      if (frameEl) {
        const frameRect = frameEl.getBoundingClientRect()
        const containerRect = portalContainer?.getBoundingClientRect() ?? { left: 0, top: 0 }
        writeWindowPosition(appId, {
          left: Math.round(frameRect.left - containerRect.left),
          top: Math.round(frameRect.top - containerRect.top),
        })
      }
    }
    onDragChange?.(isDragging)
  }

  const handleResizeChange = (isResizing: boolean): void => {
    if (autoSize) {
      const frameEl = frameRef.current
      if (frameEl)
        setManualSize({ width: frameEl.offsetWidth, height: frameEl.offsetHeight })
    }
    onResizeChange?.(isResizing)
  }

  const minWidth = (autoSize ? fitSize?.width : undefined) ?? defaultSize?.width
  const minHeight = (autoSize ? fitSize?.height : undefined) ?? defaultSize?.height

  const {
    dragging,
    resizing,
    setDragHandleRef,
    setFrameRef,
    setResizeHandleRef,
  } = useShellWindowInteraction({
    windowId,
    container: portalContainer,
    draggable: !isMobile,
    resizable: !isMobile && !disableResize,
    onActivate: () => actions.activate(windowId),
    onDragChange: handleDragChange,
    onResizeChange: handleResizeChange,
    clampPositionOnResize: true,
    minWidth,
    minHeight,
  })

  const setFrame = (el: HTMLDivElement | null): void => {
    frameRef.current = el
    setFrameRef(el)
  }

  return (
    <BaseWindow
      windowId={windowId}
      className={className}
      contentClassName={contentClassName}
      titleIcon={titleIcon}
      disableMaximize={disableMaximize || isMobile}
      disableMinimize={disableMinimize}
      disableResize={disableResize || isMobile}
      defaultSize={defaultSize}
      defaultPosition={resolvedDefaultPosition}
      autoSize={autoSize}
      contentSize={contentSize}
      sizeOverride={manualSize}
      onAutoFit={setFitSize}
      isInteracting={dragging || resizing}
      loadingCursor={loadingCursor}
      frameRef={setFrame}
      dragRef={setDragHandleRef}
      resizeRef={setResizeHandleRef}
      isMobile={isMobile}
      mobileVisible={mobileVisible}
    >
      {children}
    </BaseWindow>
  )
}
