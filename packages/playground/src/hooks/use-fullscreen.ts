import { useState } from 'react'
import { useEventListener } from '../lib/react/use-event-listener'

type FullscreenTarget = React.RefObject<Element | null>

export function useFullscreen(ref: FullscreenTarget): {
  isFullscreen: boolean
  enter: () => Promise<void>
  exit: () => Promise<void>
  toggle: () => Promise<void>
} {
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEventListener(document, 'fullscreenchange', () => {
    setIsFullscreen(document.fullscreenElement === ref.current)
  })

  const enter = async (): Promise<void> => {
    const el = ref.current
    if (!el || document.fullscreenElement === el)
      return
    try {
      await el.requestFullscreen()
    }
    catch (error) {
      console.error('Failed to enter fullscreen.', error)
    }
  }

  const exit = async (): Promise<void> => {
    if (document.fullscreenElement !== ref.current)
      return
    try {
      await document.exitFullscreen()
    }
    catch (error) {
      console.error('Failed to exit fullscreen.', error)
    }
  }

  const toggle = async (): Promise<void> => {
    if (document.fullscreenElement === ref.current) {
      await exit()
    }
    else {
      await enter()
    }
  }

  return { isFullscreen, enter, exit, toggle }
}
