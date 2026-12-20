import type { ReactNode } from 'react'

const LABEL_MAX_CHARS = 20

function truncateLabel(label: string, selected: boolean): string {
  if (selected || label.length <= LABEL_MAX_CHARS)
    return label
  return `${label.slice(0, LABEL_MAX_CHARS - 1).trimEnd()}…`
}

const SELECTED_ICON_FILTER = 'brightness-50 sepia hue-rotate-180 saturate-200'

export interface IconTileProps {
  icon: ReactNode
  label: string
  selected: boolean
  variant?: 'tile' | 'row'
  labelSlot?: ReactNode
  labelBackgroundColor?: string
  className?: string
}

export function IconTile({
  icon,
  label,
  selected,
  variant = 'tile',
  labelSlot,
  labelBackgroundColor,
  className,
}: IconTileProps): React.ReactElement {
  const tile = variant === 'tile'
  const container = tile
    ? 'flex w-full flex-col items-center gap-0.5'
    : 'flex w-full min-w-0 items-center gap-1'
  const labelLayout = tile
    ? 'max-w-18 text-center leading-[1.2] wrap-break-word'
    : 'min-w-0 truncate'
  const labelState = selected
    ? 'bg-(--button-face) text-(--button-text) group-focus-within/selection:bg-(--hilight) group-focus-within/selection:text-(--hilight-text) group-focus-within/selection:group-focus-within/item:outline-dotted group-focus-within/selection:group-focus-within/item:outline-1 group-focus-within/selection:group-focus-within/item:outline-(--hilight-text)'
    : ''

  return (
    <div className={`${container}${className
      ? ` ${className}`
      : ''}`}
    >
      <span className={`pointer-events-auto shrink-0${selected
        ? ` ${SELECTED_ICON_FILTER}`
        : ''}`}
      >
        {icon}
      </span>
      {labelSlot
        ? (
            <span className="pointer-events-auto my-px flex min-w-0 max-w-full">{labelSlot}</span>
          )
        : (
            <span
              className={`pointer-events-auto my-px px-0.5 py-px ${labelLayout} ${labelState}`}
              style={{
                backgroundColor: selected ? undefined : labelBackgroundColor,
              }}
              title={label}
            >
              {truncateLabel(label, selected)}
            </span>
          )}
    </div>
  )
}
