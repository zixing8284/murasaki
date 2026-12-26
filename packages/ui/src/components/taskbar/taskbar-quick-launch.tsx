import { useCallback, useEffect, useRef, useState } from 'react'

import { getScreenFromLocalMatrix, scaleMagnitude } from '../../lib/pointer-transform'
import { cn } from '../../lib/utils'

import { ExpandArrowIcon } from './taskbar-icons'

export interface TaskbarQuickLaunchIcon {
  src: string
  alt: string
  title: string
  onClick?: () => void
}

export interface TaskbarQuickLaunchProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  icons: TaskbarQuickLaunchIcon[]
  defaultVisibleCount?: number
  visibleCount?: number
  onVisibleCountChange?: (visibleCount: number) => void
  iconStepWidth?: number
}

const ICON_STEP_WIDTH_DEFAULT = 24
const DEFAULT_VISIBLE_COUNT_DEFAULT = 2

function clampVisibleCount(value: number, max: number): number {
  if (!Number.isFinite(value))
    return 0
  return Math.max(0, Math.min(Math.round(value), max))
}

function ExpandArrowButton({ onClick }: { onClick: () => void }): React.ReactElement {
  return (
    <button
      type="button"
      className="flex items-start justify-center w-3 h-5 cursor-pointer bg-transparent border-none p-0 hover:bg-(--button-face) text-(--button-text)"
      onClick={onClick}
      title="Show all Quick Launch icons"
    >
      <ExpandArrowIcon />
    </button>
  )
}

function QuickLaunchDivider({
  isDragging,
  onMouseDown,
}: {
  isDragging: boolean
  onMouseDown: (clientX: number) => void
}): React.ReactElement {
  return (
    <div className="flex items-center mx-0.5 gap-px">
      <div className="h-5.5 w-px border-l border-l-(--button-shadow) border-r border-r-(--button-hilight)" />
      <div
        role="separator"
        aria-orientation="vertical"
        tabIndex={0}
        className={cn(
          'shadow-(--shadow-raised) h-5 w-1 cursor-ew-resize',
          isDragging
            ? 'bg-(--button-shadow) flex items-center justify-center'
            : '',
        )}
        onMouseDown={(e) => {
          e.preventDefault()
          onMouseDown(e.clientX)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            const rect = e.currentTarget.getBoundingClientRect()
            onMouseDown((rect.left + rect.right) / 2)
          }
        }}
        title="Drag to resize Quick Launch"
      >
        {isDragging && (
          <div className="flex flex-col gap-0.5">
            <div className="w-px h-0.5 bg-(--button-shadow)" />
            <div className="w-px h-0.5 bg-(--button-shadow)" />
            <div className="w-px h-0.5 bg-(--button-shadow)" />
          </div>
        )}
      </div>
    </div>
  )
}

export function TaskbarQuickLaunch({
  icons,
  defaultVisibleCount = DEFAULT_VISIBLE_COUNT_DEFAULT,
  visibleCount,
  onVisibleCountChange,
  iconStepWidth = ICON_STEP_WIDTH_DEFAULT,
  className,
  ref,
  ...props
}: TaskbarQuickLaunchProps): React.ReactElement {
  const [uncontrolledVisibleCount, setUncontrolledVisibleCount] = useState(() => clampVisibleCount(defaultVisibleCount, icons.length))
  const [dragWidth, setDragWidth] = useState<number | null>(null)
  const [drag, setDrag] = useState<{ startX: number, startWidth: number, scale: number } | null>(null)
  const quickLaunchRef = useRef<HTMLDivElement>(null)

  const maxQuickLaunchWidth = icons.length * iconStepWidth
  const resolvedVisibleCount = clampVisibleCount(visibleCount ?? uncontrolledVisibleCount, icons.length)
  const quickLaunchWidth = dragWidth ?? resolvedVisibleCount * iconStepWidth

  const setVisibleIconCount = useCallback((nextCount: number): void => {
    const clamped = clampVisibleCount(nextCount, icons.length)
    if (visibleCount === undefined) {
      setUncontrolledVisibleCount(clamped)
    }
    onVisibleCountChange?.(clamped)
  }, [
    visibleCount,
    setUncontrolledVisibleCount,
    onVisibleCountChange,
    icons.length,
  ])

  const visibleIconsCount = Math.max(0, Math.floor(quickLaunchWidth / iconStepWidth))

  const visibleIcons = icons.slice(0, visibleIconsCount)

  const hasHiddenIcons = visibleIconsCount < icons.length

  const handleExpandQuickLaunch = (): void => {
    setDragWidth(null)
    setVisibleIconCount(icons.length)
  }

  const handleStartDrag = (clientX: number): void => {
    if (!quickLaunchRef.current)
      return
    setDrag({
      startX: clientX,
      startWidth: quickLaunchWidth,
      scale: scaleMagnitude(getScreenFromLocalMatrix(quickLaunchRef.current)),
    })
  }

  useEffect(() => {
    if (!drag)
      return

    const handleMouseMove = (e: MouseEvent): void => {
      const newWidth = drag.startWidth + (e.clientX - drag.startX) / drag.scale
      const snappedWidth = Math.round(newWidth / iconStepWidth) * iconStepWidth

      const elasticMax = maxQuickLaunchWidth + iconStepWidth
      const clampedWidth = Math.max(0, Math.min(snappedWidth, elasticMax))

      setDragWidth(clampedWidth)
      setVisibleIconCount(Math.min(Math.floor(clampedWidth / iconStepWidth), icons.length))
    }

    const handleMouseUp = (): void => {
      setDragWidth(null)
      setDrag(null)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [
    icons.length,
    drag,
    maxQuickLaunchWidth,
    iconStepWidth,
    setVisibleIconCount,
  ])

  useEffect(() => {
    if (drag) {
      document.body.style.cursor = 'var(--cursor-ew-resize, ew-resize)'
    }
    else {
      document.body.style.cursor = ''
    }

    return () => {
      document.body.style.cursor = ''
    }
  }, [drag])

  return (
    <div ref={ref} className={cn('contents', className)} {...props}>
      {/* Quick Launch Icons */}
      <div
        ref={quickLaunchRef}
        className="flex flex-row items-center overflow-hidden shrink-0"
        style={{ width: quickLaunchWidth, minWidth: 0 }}
      >
        {visibleIcons.map(icon => (
          <button
            key={icon.src}
            type="button"
            title={icon.title}
            onClick={icon.onClick}
            className="mx-0.5 p-0.5 shrink-0 cursor-pointer bg-transparent border-none hover:shadow-(--shadow-raised-outer) active:shadow-(--shadow-sunken-outer)"
          >
            <img
              src={icon.src}
              alt={icon.alt}
              draggable={false}
              className="block size-4 shrink-0"
              style={{ imageRendering: 'pixelated' }}
            />
          </button>
        ))}
      </div>

      {/* Expand Arrow - shown when there are hidden icons */}
      {hasHiddenIcons && (
        <ExpandArrowButton onClick={handleExpandQuickLaunch} />
      )}

      {/* Draggable Divider */}
      <QuickLaunchDivider isDragging={drag !== null} onMouseDown={handleStartDrag} />
    </div>
  )
}
