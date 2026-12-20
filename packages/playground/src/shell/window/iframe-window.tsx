import type { ReactNode } from 'react'
import type { AppId } from '../../contexts/process/directory'
import { useRef, useState } from 'react'
import appDirectory from '../../contexts/process/directory'
import { useProcess, useProcessActions } from '../../contexts/process/hooks'
import { useSystemBusy } from '../../contexts/system-cursor'
import { assetPath } from '../../lib/asset-path'
import { useEventListener } from '../../lib/react/use-event-listener'
import { useIframeWindow } from '../iframe/use-iframe-window'
import { AppLaunchSplash } from './app-launch-splash'
import { RndWindow } from './rnd-window'

interface IframeWindowProps {
  windowId: string
  src: string
  className?: string
  contentClassName?: string
  titleIcon?: ReactNode
  disableMaximize?: boolean
  disableMinimize?: boolean
  disableResize?: boolean
  isMobile?: boolean
  mobileVisible?: boolean
  autoSize?: boolean
  autoSizeMinContent?: { width?: number, height?: number }
}

const MOBILE_VIEWPORT_MIN_WIDTH = 320
const MOBILE_VIEWPORT_MIN_HEIGHT = 480

interface MobileIframeViewport {
  width: number
  height: number
  scale: number
}

export function IframeWindow({
  windowId,
  src,
  className,
  contentClassName,
  titleIcon,
  disableMaximize = false,
  disableMinimize = false,
  disableResize = false,
  isMobile = false,
  mobileVisible = true,
  autoSize = false,
  autoSizeMinContent,
}: IframeWindowProps): React.ReactElement | null {
  const actions = useProcessActions()
  const win = useProcess(windowId)
  const { iframeRef: onIframeRef, handleIframeLoad, iframeLoaded, isLoading, focusIframe, cancelIframeInteraction, sandbox, referrerPolicy } = useIframeWindow({
    windowId,
  })

  useSystemBusy(isLoading, 'working')

  const iframeElementRef = useRef<HTMLIFrameElement | null>(null)
  const mergedIframeRef = (el: HTMLIFrameElement | null): void => {
    iframeElementRef.current = el
    onIframeRef(el)
  }

  const [contentSize, setContentSize] = useState<{ width: number, height: number } | null>(null)
  const [mobileViewport, setMobileViewport] = useState<MobileIframeViewport | null>(null)
  const minContentWidth = autoSizeMinContent?.width ?? 0
  const minContentHeight = autoSizeMinContent?.height ?? 0
  const handleMessage = (event: MessageEvent): void => {
    if (event.source !== iframeElementRef.current?.contentWindow)
      return
    const data = event.data as { type?: string, width?: number, height?: number }
    if (data?.type === 'arcade:size' && typeof data.width === 'number' && typeof data.height === 'number') {
      setContentSize({
        width: Math.max(Math.round(data.width), minContentWidth),
        height: Math.max(Math.round(data.height), minContentHeight),
      })
    }
  }
  useEventListener(autoSize
    ? window
    : null, 'message', handleMessage)

  const observeViewport = (viewport: HTMLDivElement | null): (() => void) | undefined => {
    if (!viewport || !isMobile || !autoSize || !iframeLoaded || !mobileVisible || !win?.isActive)
      return

    const measure = (): void => {
      const { clientWidth, clientHeight } = viewport
      if (clientWidth <= 0 || clientHeight <= 0)
        return

      const contentWidth = Math.max(contentSize?.width ?? 0, MOBILE_VIEWPORT_MIN_WIDTH)
      const contentHeight = Math.max(contentSize?.height ?? 0, MOBILE_VIEWPORT_MIN_HEIGHT)
      const scale = Math.min(clientWidth / contentWidth, clientHeight / contentHeight)
      if (!Number.isFinite(scale) || scale <= 0)
        return

      const next = {
        width: clientWidth / scale,
        height: clientHeight / scale,
        scale,
      }
      setMobileViewport((current) => {
        if (
          current
          && Math.abs(current.width - next.width) < 0.5
          && Math.abs(current.height - next.height) < 0.5
          && Math.abs(current.scale - next.scale) < 0.0005
        ) {
          return current
        }
        return next
      })
    }

    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    measure()
    return () => observer.disconnect()
  }

  const iframeViewportStyle = isMobile && autoSize && mobileViewport
    ? {
        width: `${mobileViewport.width}px`,
        height: `${mobileViewport.height}px`,
        transform: `scale(${mobileViewport.scale})`,
        transformOrigin: 'top left',
      }
    : undefined

  const handleInteractionChange = (active: boolean): void => {
    if (iframeElementRef.current) {
      iframeElementRef.current.style.pointerEvents = active ? 'none' : ''
    }
  }

  if (!win)
    return null

  const entry = appDirectory[win.process.appId as AppId]

  return (
    <RndWindow
      windowId={windowId}
      className={className}
      contentClassName={contentClassName}
      titleIcon={titleIcon}
      disableMaximize={disableMaximize || isMobile}
      disableMinimize={disableMinimize}
      disableResize={disableResize || isMobile}
      autoSize={autoSize}
      contentSize={contentSize}
      loadingCursor={isLoading}
      onDragChange={handleInteractionChange}
      onResizeChange={handleInteractionChange}
      isMobile={isMobile}
      mobileVisible={mobileVisible}
    >
      <div
        ref={observeViewport}
        className={`size-full relative overflow-hidden overscroll-contain touch-none ${iframeLoaded ? '' : 'opacity-0'}`}
        onPointerDown={(e) => {
          e.stopPropagation()
          actions.activate(windowId)
          focusIframe()
        }}
        onPointerLeave={() => {
          cancelIframeInteraction()
        }}
      >
        {!iframeLoaded && (
          <div className="absolute inset-0">
            <AppLaunchSplash
              name={entry?.name ?? win.process.title}
              iconSrc={entry
                ? assetPath(entry.icon.lg)
                : undefined}
            />
          </div>
        )}
        <iframe
          ref={mergedIframeRef}
          src={assetPath(src)}
          sandbox={sandbox}
          onLoad={handleIframeLoad}
          referrerPolicy={referrerPolicy}
          className="size-full border-none block"
          style={iframeViewportStyle}
          title={win.process.title}
        />
        {!win.isActive && (
          <div
            aria-hidden
            className="absolute inset-0 cursor-default"
            onPointerDown={(e) => {
              e.stopPropagation()
              actions.activate(windowId)
              focusIframe()
            }}
          />
        )}
      </div>
    </RndWindow>
  )
}
