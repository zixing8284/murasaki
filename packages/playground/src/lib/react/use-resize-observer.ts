import { useEffect, useEffectEvent } from 'react'

export function useResizeObserver(element: Element | null, onResize: (entry: ResizeObserverEntry) => void): void {
  const onChange = useEffectEvent(onResize)

  useEffect(() => {
    if (!element)
      return
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry)
        onChange(entry)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])
}
