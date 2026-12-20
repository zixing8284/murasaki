import { useState } from 'react'

export interface ContainFit {
  scale: number
  offsetX: number
  offsetY: number
}

const IDENTITY_FIT: ContainFit = { scale: 1, offsetX: 0, offsetY: 0 }

export function useContainScale(
  contentWidth: number,
  contentHeight: number,
): ContainFit & { containerRef: (element: HTMLElement | null) => (() => void) | undefined } {
  const [fit, setFit] = useState<ContainFit>(IDENTITY_FIT)

  const containerRef = (el: HTMLElement | null): (() => void) | undefined => {
    if (!el)
      return

    const apply = (width: number, height: number): void => {
      if (width <= 0 || height <= 0)
        return
      const scale = Math.min(width / contentWidth, height / contentHeight)
      const offsetX = Math.round((width - contentWidth * scale) / 2)
      const offsetY = Math.round((height - contentHeight * scale) / 2)
      setFit(prev =>
        Math.abs(prev.scale - scale) < 0.0005 && prev.offsetX === offsetX && prev.offsetY === offsetY
          ? prev
          : { scale, offsetX, offsetY },
      )
    }

    const measure = (): void => apply(el.clientWidth, el.clientHeight)
    measure()

    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect
      if (box)
        apply(box.width, box.height)
    })
    observer.observe(el)
    window.addEventListener('resize', measure)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }

  return { ...fit, containerRef }
}
