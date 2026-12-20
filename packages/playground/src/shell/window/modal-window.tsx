import type { ReactNode } from 'react'
import {
  Window,
  WindowButtons,
  WindowCloseButton,
  WindowContent,
  WindowFrame,
  WindowPortal,
  WindowTitle,
  WindowTitleBar,
} from '@murasaki-io/react98'
import { useId, useRef } from 'react'
import { useLayoutMountEffect } from '../../lib/react/use-mount-effect'
import { scheduleFrame } from '../../lib/timing'
import { getScreenFromLocalMatrix, scaleMagnitude } from '../input/geometry'
import { useShellWindowInteraction } from '../input/use-shell-window-interaction'
import { useModalWindowHost } from './modal-window-host-context'

export interface ModalWindowProps {
  title: string
  icon?: ReactNode
  width: number
  height: number
  offset?: { left: number, top: number }
  contentClassName?: string
  onClose: () => void
  children: ReactNode
}

export function ModalWindow({
  title,
  icon,
  width,
  height,
  offset,
  contentClassName,
  onClose,
  children,
}: ModalWindowProps): React.ReactElement {
  const host = useModalWindowHost()
  const id = useId()
  const block = host?.block
  const container = host?.container ?? null

  const { frameRef, setFrameRef, setDragHandleRef } = useShellWindowInteraction({
    windowId: `modal-${id}`,
    container,
    resizable: false,
    onActivate: host?.onActivate,
  })

  useLayoutMountEffect(() => block?.())

  const placedRef = useRef(false)

  useLayoutMountEffect(() => {
    const frame = frameRef.current
    if (!frame || placedRef.current)
      return
    placedRef.current = true
    const bounds = container?.getBoundingClientRect()
    const scale = scaleMagnitude(getScreenFromLocalMatrix(frame))
    const areaWidth = container?.clientWidth ?? document.documentElement.clientWidth
    const areaHeight = container?.clientHeight ?? document.documentElement.clientHeight
    const maxLeft = Math.max(0, areaWidth - Math.min(width, areaWidth))
    const maxTop = Math.max(0, areaHeight - Math.min(height, areaHeight))
    const owner = offset
      ? host?.getOwnerFrame()?.getBoundingClientRect()
      : undefined
    let left = maxLeft / 2
    let top = maxTop / 2
    if (owner && bounds && offset) {
      left = (owner.left - bounds.left) / scale + offset.left
      top = (owner.top - bounds.top) / scale + offset.top
    }
    frame.style.left = `${Math.round(Math.min(maxLeft, Math.max(0, left)))}px`
    frame.style.top = `${Math.round(Math.min(maxTop, Math.max(0, top)))}px`
    frame.focus({ preventScroll: true })
  })

  const restoreFocus = (event: React.FocusEvent<HTMLElement>): void => {
    const frame = event.currentTarget
    scheduleFrame(() => {
      if (!frame.contains(document.activeElement))
        frame.focus({ preventScroll: true })
    })
  }

  return (
    <Window
      active={host?.active ?? true}
      minimized={host?.minimized ?? false}
      positioning="absolute"
      maximizable={false}
    >
      <WindowPortal container={container}>
        <WindowFrame
          ref={setFrameRef}
          aria-label={title}
          className="max-h-full max-w-full outline-none"
          role="dialog"
          style={{ width, height, zIndex: host?.zIndex }}
          tabIndex={-1}
          onBlur={restoreFocus}
          onKeyDown={(event) => {
            if (event.key !== 'Escape')
              return
            event.stopPropagation()
            onClose()
          }}
          onPointerDown={(event) => {
            event.stopPropagation()
            host?.onActivate()
          }}
        >
          <WindowTitleBar ref={setDragHandleRef} className="touch-none">
            <WindowTitle icon={icon}>{title}</WindowTitle>
            <WindowButtons>
              <WindowCloseButton onClick={onClose} />
            </WindowButtons>
          </WindowTitleBar>
          <WindowContent className={contentClassName}>{children}</WindowContent>
        </WindowFrame>
      </WindowPortal>
    </Window>
  )
}
