import type { Cancel } from '../../../lib/timing'
import { Button } from '@murasaki-io/react98'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useScreenBoundary } from '../../../contexts/screen-boundary'
import { useEventListener } from '../../../lib/react/use-event-listener'
import { scheduleFrame } from '../../../lib/timing'

function handleRefresh(): void {
  window.location.reload()
}

export function SwUpdateBalloon(): React.ReactElement {
  const screenBoundary = useScreenBoundary()
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<{ bottom: number, right: number } | null>(null)

  useEventListener(window, 'sw-update', () => setOpen(true))

  const trackAnchor = (anchor: HTMLSpanElement | null): (() => void) | undefined => {
    if (!open || !anchor)
      return

    let cancelFrame: Cancel | null = null

    const compute = (): void => {
      const rect = anchor.getBoundingClientRect()
      setPosition((prev) => {
        const next = {
          bottom: window.innerHeight - rect.top + 8,
          right: window.innerWidth - rect.right,
        }
        if (
          prev
          && Math.abs(prev.bottom - next.bottom) < 0.5
          && Math.abs(prev.right - next.right) < 0.5
        ) {
          return prev
        }
        return next
      })
    }

    const scheduleCompute = (): void => {
      if (cancelFrame !== null)
        return
      cancelFrame = scheduleFrame(() => {
        cancelFrame = null
        compute()
      })
    }

    const boundaryElement = screenBoundary?.current ?? null
    const observer = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(scheduleCompute)

    observer?.observe(anchor)
    if (boundaryElement)
      observer?.observe(boundaryElement)

    window.addEventListener('resize', scheduleCompute)
    window.addEventListener('scroll', scheduleCompute, true)

    scheduleCompute()

    return () => {
      cancelFrame?.()
      observer?.disconnect()
      window.removeEventListener('resize', scheduleCompute)
      window.removeEventListener('scroll', scheduleCompute, true)
    }
  }

  const handleDismiss = (): void => {
    setOpen(false)
    setPosition(null)
  }

  return (
    <>
      <span ref={trackAnchor} className="absolute right-0 top-0 size-0 pointer-events-none" />

      {open && position && createPortal(
        <div
          className="fixed w-65 z-9999"
          style={{ bottom: position.bottom, right: position.right }}
        >
          <div className="bg-(--info-window) border border-(--window-frame) shadow-[2px_2px_0_var(--button-dk-shadow)] p-2">
            <div className="flex items-start justify-between mb-1.5">
              <span className="font-bold text-(--info-text) leading-tight">
                Software Update
              </span>
              <button
                type="button"
                aria-label="Close"
                className="w-3.5 h-3 flex items-center justify-center bg-(--button-face) shadow-(--shadow-raised) active:shadow-(--shadow-sunken) border-none cursor-pointer shrink-0 ml-2 mt-px"
                onClick={handleDismiss}
              >
                <svg fill="none" height={6} viewBox="0 0 6 6" width={6}>
                  <path
                    clipRule="evenodd"
                    d="M0 0H1V1H2V2H3V3H4V2H5V1H6V2H5V3H4V4H5V5H6V6H5V5H4V4H3V3H2V4H1V5H0V4H1V3H2V2H1V1H0V0Z"
                    fill="currentColor"
                    fillRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            <p className="text-(--info-text) leading-snug mb-2">
              Programs have been updated. Please refresh to apply changes.
            </p>

            <div className="flex justify-end">
              <Button onClick={handleRefresh} className="min-w-18.75">
                Refresh
              </Button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
