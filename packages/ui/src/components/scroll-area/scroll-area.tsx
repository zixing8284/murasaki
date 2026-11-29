/* eslint-disable react-refresh/only-export-components */

import * as React from 'react'

import { cn, cnPure } from '../../lib/utils'
import { useScrollbar } from '../../primitives/scrollbar/use-scrollbar'
import { ScrollAreaContext } from './scroll-area-context'
import { ScrollAreaCorner } from './scroll-area-corner'
import { ScrollAreaScrollbar } from './scroll-area-scrollbar'
import { BAR_SIZE, BTN_HEIGHT, useScrollState } from './use-scroll-state'

export type ScrollAreaProps = React.ComponentProps<'div'>

/**
 * A Windows 98-style scroll area — declarative React compound component.
 *
 * Renders scrollbars as React elements with observer-based sync.
 * Both vertical and horizontal scrollbars appear automatically when content
 * overflows. Use `ScrollAreaLegacy` if you need the imperative DOM approach.
 *
 * @example
 * ```tsx
 * <ScrollArea className="h-[200px] w-[300px]">
 *   <p>Long content that overflows…</p>
 * </ScrollArea>
 * ```
 */
export function ScrollArea({
  children,
  className,
  ...props
}: ScrollAreaProps): React.ReactElement {
  const viewportRef = React.useRef<HTMLDivElement>(null)
  const scrollState = useScrollState(viewportRef)

  // The scrollbars are siblings of the viewport, so wheel/two-finger scroll over
  // them has no scrollable ancestor. Forward it to the viewport (non-passive so
  // preventDefault works; React's onWheel is passive).
  React.useEffect(() => {
    const vp = viewportRef.current
    const root = vp?.parentElement
    if (!vp || !root)
      return
    const onWheel = (e: WheelEvent): void => {
      if (vp.contains(e.target as Node))
        return
      if (e.deltaY !== 0)
        vp.scrollTop += e.deltaY
      if (e.deltaX !== 0)
        vp.scrollLeft += e.deltaX
      e.preventDefault()
    }
    root.addEventListener('wheel', onWheel, { passive: false })
    return () => root.removeEventListener('wheel', onWheel)
  }, [])

  const contextValue = {
    viewportRef,
    metrics: scrollState.metrics,
    vTrackRef: scrollState.vTrackRef,
    hTrackRef: scrollState.hTrackRef,
    scrollStep: scrollState.scrollStep,
    scrollPage: scrollState.scrollPage,
    startDrag: scrollState.startDrag,
    startRepeat: scrollState.startRepeat,
    BAR_SIZE,
    BTN_HEIGHT,
  }

  const { hasVertical, hasHorizontal } = scrollState.metrics

  return (
    <ScrollAreaContext value={contextValue}>
      <div className={cn('relative box-border p-[2px]', className)} {...props}>
        <div className="relative size-full">
          <div
            ref={viewportRef}
            className={cnPure('overflow-auto box-border')}
            style={{
              width: hasVertical
                ? `calc(100% - ${BAR_SIZE}px)`
                : '100%',
              height: hasHorizontal
                ? `calc(100% - ${BTN_HEIGHT}px)`
                : '100%',
            }}
          >
            {children}
          </div>
          <ScrollAreaScrollbar orientation="vertical" />
          <ScrollAreaScrollbar orientation="horizontal" />
          <ScrollAreaCorner />
        </div>
      </div>
    </ScrollAreaContext>
  )
}

/**
 * A Windows 98-style scroll area — legacy imperative DOM approach.
 *
 * Uses `useScrollbar` to create and manage scrollbar DOM elements directly.
 * Provided for backward compatibility; prefer `ScrollArea` for new code.
 *
 * @example
 * ```tsx
 * <ScrollAreaLegacy className="h-[200px] w-[300px]">
 *   <p>Long content that overflows…</p>
 * </ScrollAreaLegacy>
 * ```
 */
export function ScrollAreaLegacy({
  children,
  className,
  ...props
}: ScrollAreaProps): React.ReactElement {
  const viewportRef = React.useRef<HTMLDivElement>(null)
  useScrollbar(viewportRef)

  return (
    <div className={cn('relative box-border p-[2px]', className)} {...props}>
      <div className="relative size-full">
        <div
          ref={viewportRef}
          className={cnPure('size-full overflow-auto')}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

export { useScrollbar } from '../../primitives/scrollbar/use-scrollbar'
export type { UseScrollbarOptions } from '../../primitives/scrollbar/use-scrollbar'

export { useScrollAreaContext } from './scroll-area-context'
export type { ScrollAreaContextValue } from './scroll-area-context'
export { ScrollAreaCorner } from './scroll-area-corner'
export { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon } from './scroll-area-icons'
export { ScrollAreaScrollbar } from './scroll-area-scrollbar'
export { ScrollAreaThumb } from './scroll-area-thumb'
