import { useRef } from 'react'
import { useEventListener } from '../lib/react/use-event-listener'

export function useClickAway<T extends HTMLElement = HTMLElement>(
  callback: (event: Event) => void,
): React.RefObject<T | null> {
  const ref = useRef<T>(null)

  const handleOutside = (event: Event): void => {
    const element = ref.current
    if (element && !element.contains(event.target as Node))
      callback(event)
  }

  useEventListener(document, 'pointerdown', handleOutside, { capture: true })
  useEventListener(document, 'touchstart', handleOutside, { capture: true })

  return ref
}
