import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import type { ProcessComponentProps } from '../../../contexts/process/types'
import { useRef } from 'react'
import { useProcess, useProcessActions } from '../../../contexts/process/hooks'
import { useWebampBounds, useWebampViewportBounds } from './webamp-bounds'
import { useWebampLoader } from './webamp-loader'
import { useWebampMilkdrop } from './webamp-milkdrop'
import { useWebampPersistence } from './webamp-persistence'
import { useWebampInteractionBoundary } from './webamp-pointer-cleanup'

export function WebampApp({ windowId }: ProcessComponentProps): React.ReactElement | null {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const processInfo = useProcess(windowId)
  const { activate, close, minimize, title } = useProcessActions()

  const callbacks = {
    onClose: () => close(windowId),
    onMinimize: () => minimize(windowId),
    onTitleChange: (next: string) => title(windowId, next),
  }

  const instance = useWebampLoader(containerRef, callbacks)
  useWebampViewportBounds(instance, containerRef)
  useWebampBounds(instance, containerRef)
  useWebampMilkdrop(instance, containerRef)
  useWebampPersistence(instance)
  useWebampInteractionBoundary(containerRef)

  const activateSelf = (): void => {
    activate(windowId)
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>): void => {
    event.stopPropagation()
    activateSelf()
  }

  if (!processInfo)
    return null

  const { zIndex, process } = processInfo

  const style: CSSProperties = {
    position: 'absolute',
    inset: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
    zIndex,
    display: process.minimized ? 'none' : undefined,
  }

  return (
    <div
      ref={containerRef}
      data-webamp-host={windowId}
      style={style}
      onPointerDownCapture={handlePointerDown}
      onContextMenuCapture={activateSelf}
    />
  )
}
