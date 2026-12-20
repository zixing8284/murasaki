import type { ComponentType } from 'react'
import type { AppId } from '../../contexts/process/directory'
import type { ProcessComponentProps, ProcessDefaultWindowConfig, ProcessDirectoryEntry } from '../../contexts/process/types'
import { Fragment, Suspense, useState } from 'react'
import appDirectory from '../../contexts/process/directory'
import { useProcesses } from '../../contexts/process/hooks'
import { useSystemBusy } from '../../contexts/system-cursor'
import { useIsMobile } from '../../hooks/use-is-mobile'
import { useMountEffect } from '../../lib/react/use-mount-effect'
import { IframeWindow } from './iframe-window'
import { RndWindow } from './rnd-window'

function WindowLoadingPlaceholder(): React.ReactElement {
  useSystemBusy(true, 'working')
  return <></>
}

function LoadDetector({ onLoaded }: { onLoaded: () => void }): null {
  useMountEffect(onLoaded)
  return null
}

interface SuspenseWindowProps {
  windowId: string
  Component: ComponentType<ProcessComponentProps> | undefined
  windowConfig: ProcessDefaultWindowConfig | undefined
  isMobile?: boolean
  mobileVisible?: boolean
}

function SuspenseWindow({ windowId, Component, windowConfig, isMobile = false, mobileVisible = true }: SuspenseWindowProps): React.ReactElement {
  const [loaded, setLoaded] = useState(false)

  return (
    <RndWindow
      windowId={windowId}
      className={windowConfig?.className}
      contentClassName={windowConfig?.contentClassName}
      disableMaximize={windowConfig?.disableMaximize || isMobile}
      disableMinimize={windowConfig?.disableMinimize}
      disableResize={windowConfig?.disableResize || isMobile}
      loadingCursor={!loaded}
      isMobile={isMobile}
      mobileVisible={mobileVisible}
    >
      <Suspense fallback={<WindowLoadingPlaceholder />}>
        <LoadDetector onLoaded={() => setLoaded(true)} />
        {Component
          ? <Component windowId={windowId} />
          : null}
      </Suspense>
    </RndWindow>
  )
}

function renderProcessWindow(
  windowId: string,
  entry: ProcessDirectoryEntry | undefined,
  Component: ComponentType<ProcessComponentProps> | undefined,
  isMobile = false,
  mobileVisible = true,
): React.ReactElement | null {
  const windowConfig = entry?.window

  if (windowConfig?.type === 'iframe') {
    return (
      <IframeWindow
        windowId={windowId}
        src={windowConfig.src}
        className={windowConfig.className}
        contentClassName={windowConfig.contentClassName}
        disableMaximize={windowConfig.disableMaximize || isMobile}
        disableMinimize={windowConfig.disableMinimize}
        disableResize={windowConfig.disableResize || isMobile}
        autoSize={windowConfig.autoSize}
        autoSizeMinContent={windowConfig.autoSizeMinContent}
        isMobile={isMobile}
        mobileVisible={mobileVisible}
      />
    )
  }

  if (windowConfig?.type === 'none') {
    return Component
      ? <Component windowId={windowId} />
      : null
  }

  return (
    <SuspenseWindow
      windowId={windowId}
      Component={Component}
      windowConfig={windowConfig}
      isMobile={isMobile}
      mobileVisible={mobileVisible}
    />
  )
}

export function WindowRenderer(): React.ReactElement {
  const { processes, foregroundId, stackOrder } = useProcesses()
  const isMobile = useIsMobile()

  const processIds = Object.keys(processes)
  const mobileVisiblePid = isMobile
    ? (() => {
        const foreground = foregroundId ? processes[foregroundId] : undefined
        if (foregroundId && foreground && !foreground.minimized) {
          return foregroundId
        }
        for (let i = stackOrder.length - 1; i >= 0; i--) {
          const pid = stackOrder[i]
          const proc = processes[pid]
          if (proc && !proc.minimized) {
            return pid
          }
        }
        return null
      })()
    : null

  return (
    <>
      {processIds.map((pid) => {
        const proc = processes[pid]
        const entry = appDirectory[proc.appId as AppId]
        const Component = proc.Component
          ?? entry?.Component
        return (
          <Fragment key={pid}>
            {renderProcessWindow(pid, entry, Component, isMobile, !isMobile || pid === mobileVisiblePid)}
          </Fragment>
        )
      })}
    </>
  )
}
