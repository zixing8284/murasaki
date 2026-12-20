import type { RefObject } from 'react'
import type { Cancel } from '../../../lib/timing'
import type { WebampCI } from './functions'
import { useSync } from '../../../lib/react/use-sync'
import { scheduleFrame } from '../../../lib/timing'
import {
  clampOpenWindowsToHost,
  dispatchWebampBrowserWindowSize,
} from './functions'

function clampQuietly(webamp: WebampCI, host: HTMLElement): void {
  try {
    clampOpenWindowsToHost(webamp, host)
  }
  catch {

  }
}

export function useWebampViewportBounds(
  instance: WebampCI | null,
  containerRef: RefObject<HTMLDivElement | null>,
): void {
  useSync(instance, (webamp) => {
    if (!webamp)
      return undefined

    let cancelFrame: Cancel | undefined

    const syncNow = (): void => {
      const host = containerRef.current
      dispatchWebampBrowserWindowSize(webamp, host)
      clampOpenWindowsToHost(webamp, host)
    }

    const scheduleSync = (): void => {
      cancelFrame?.()
      cancelFrame = scheduleFrame(syncNow)
    }

    syncNow()
    scheduleSync()

    const host = containerRef.current
    const observer = host
      ? new ResizeObserver(scheduleSync)
      : null
    if (host && observer)
      observer.observe(host)

    window.addEventListener('resize', scheduleSync)
    return () => {
      cancelFrame?.()
      observer?.disconnect()
      window.removeEventListener('resize', scheduleSync)
    }
  })
}

export function useWebampBounds(
  instance: WebampCI | null,
  containerRef: RefObject<HTMLDivElement | null>,
): void {
  useSync(instance, (webamp) => {
    if (!webamp)
      return undefined

    let reentrancyGuard = false

    const clamp = (): void => {
      if (reentrancyGuard)
        return

      const host = containerRef.current
      if (!host)
        return

      reentrancyGuard = true
      clampQuietly(webamp, host)
      reentrancyGuard = false
    }

    return webamp._actionEmitter.on('UPDATE_WINDOW_POSITIONS', clamp)
  })
}
