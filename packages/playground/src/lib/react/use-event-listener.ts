import { useEffect, useEffectEvent } from 'react'

type Listener<E extends Event> = (event: E) => void

export function useEventListener<K extends keyof WindowEventMap>(target: Window | null, type: K, listener: Listener<WindowEventMap[K]>, options?: AddEventListenerOptions): void
export function useEventListener<K extends keyof DocumentEventMap>(target: Document | null, type: K, listener: Listener<DocumentEventMap[K]>, options?: AddEventListenerOptions): void
export function useEventListener<K extends keyof HTMLElementEventMap>(target: HTMLElement | null, type: K, listener: Listener<HTMLElementEventMap[K]>, options?: AddEventListenerOptions): void
export function useEventListener<K extends keyof MediaQueryListEventMap>(target: MediaQueryList | null, type: K, listener: Listener<MediaQueryListEventMap[K]>, options?: AddEventListenerOptions): void
export function useEventListener(target: EventTarget | null, type: string, listener: Listener<Event>, options?: AddEventListenerOptions): void
export function useEventListener(target: EventTarget | null, type: string, listener: Listener<Event>, options: AddEventListenerOptions = {}): void {
  const onEvent = useEffectEvent(listener)
  const { capture, passive, once } = options

  useEffect(() => {
    if (!target)
      return
    const handle: EventListener = event => onEvent(event)
    target.addEventListener(type, handle, { capture, passive, once })
    return () => target.removeEventListener(type, handle, { capture })
  }, [target, type, capture, passive, once])
}
