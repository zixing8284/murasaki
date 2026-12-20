import type { Cancel } from '../lib/timing'
import { useRef } from 'react'
import { useEventListener } from '../lib/react/use-event-listener'
import { useSync } from '../lib/react/use-sync'
import { scheduleTimeout } from '../lib/timing'

const IDLE_WINDOW_MS = 180

export function usePinchZoomPause(enabled: boolean): void {
  const activeRef = useRef(false)
  const cancelIdleRef = useRef<Cancel | undefined>(undefined)

  const clear = (): void => {
    cancelIdleRef.current?.()
    cancelIdleRef.current = undefined
    if (activeRef.current) {
      activeRef.current = false
      document.documentElement.removeAttribute('data-zooming')
    }
  }

  const mark = (): void => {
    if (!activeRef.current) {
      activeRef.current = true
      document.documentElement.setAttribute('data-zooming', '')
    }
    cancelIdleRef.current?.()
    cancelIdleRef.current = scheduleTimeout(clear, IDLE_WINDOW_MS)
  }

  const target = enabled
    ? window
    : null

  useEventListener(target, 'wheel', (event) => {
    if (event.ctrlKey)
      mark()
  }, { passive: true })
  useEventListener(target, 'gesturestart', mark)
  useEventListener(target, 'gesturechange', mark)
  useEventListener(target, 'gestureend', mark)

  useSync(enabled, isEnabled => isEnabled
    ? clear
    : undefined)
}
