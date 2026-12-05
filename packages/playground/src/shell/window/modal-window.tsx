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
import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import { getScreenFromLocalMatrix, scaleMagnitude } from '../input/geometry'
import { useShellWindowInteraction } from '../input/use-shell-window-interaction'
import { useModalWindowHost } from './modal-window-host-context'

export interface ModalWindowProps {
  title: string
  icon?: ReactNode
  width: number
  height: number
  /**
   * Open beside the owner (right, else left, else centered over it), `gap` away and
   * `top` below its top edge. Centered on the desktop when omitted.
   */
  placement?: { gap: number, top: number }
  contentClassName?: string
  onClose: () => void
  children: ReactNode
}

/**
 * A draggable modal child window (the shell-level dialog primitive).
 *
 * It always stays inside the desktop work area: the initial position is clamped
 * in logical desktop pixels (scale-aware, see ADR 0013), the frame is capped to
 * the desktop, and dragging is bounded by the same container. It also blocks
 * its owner (`ModalWindowHost`) until closed. Use this instead of hand-rolling
 * positioning/portal/blocking per dialog.
 */
export function ModalWindow({
  title,
  icon,
  width,
  height,
  placement,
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

  useLayoutEffect(() => block?.(), [block])

  const placedRef = useRef(false)

  // Placement is decided once, when the modal opens.
  useLayoutEffect(() => {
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
    const owner = placement
      ? host?.getOwnerFrame()?.getBoundingClientRect()
      : undefined
    let left = maxLeft / 2
    let top = maxTop / 2
    if (owner && bounds && placement) {
      const ownerLeft = (owner.left - bounds.left) / scale
      const ownerRight = (owner.right - bounds.left) / scale
      const ownerWidth = ownerRight - ownerLeft
      const right = ownerRight + placement.gap
      const before = ownerLeft - width - placement.gap
      left = right <= maxLeft
        ? right
        : before >= 0
          ? before
          : ownerLeft + (ownerWidth - width) / 2
      top = (owner.top - bounds.top) / scale + placement.top
    }
    frame.style.left = `${Math.round(Math.min(maxLeft, Math.max(0, left)))}px`
    frame.style.top = `${Math.round(Math.min(maxTop, Math.max(0, top)))}px`
    frame.focus({ preventScroll: true })
  }, [
    container,
    frameRef,
    height,
    host,
    placement,
    width,
  ])

  useEffect(() => {
    const frame = frameRef.current
    if (!frame)
      return
    // The owner is inert, so focus must live in the modal for Escape to reach it.
    function handleFocusOut(): void {
      requestAnimationFrame(() => {
        if (frame && !frame.contains(document.activeElement))
          frame.focus({ preventScroll: true })
      })
    }
    frame.addEventListener('focusout', handleFocusOut)
    return () => frame.removeEventListener('focusout', handleFocusOut)
  }, [frameRef])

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
