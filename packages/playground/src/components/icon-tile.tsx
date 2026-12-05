import type { ReactNode } from 'react'

/**
 * Shared Windows 98 icon tile used by the desktop and the Explorer content
 * pane so both obey the same rules:
 *
 * - Only the icon and label are pointer targets. The interactive parent must
 *   set `pointer-events-none`; clicks beside the glyph then fall through to the
 *   surface behind (desktop / content pane) and deselect.
 * - Long labels truncate with an ellipsis; the selected tile shows the full
 *   label (it wraps to as many lines as needed).
 * - Selection is retained independently of focus; the interactive parent is a
 *   `group/selection` for active highlighting and `group/item` for the
 *   focused item's outline.
 *
 * The unselected label colour is inherited, so the caller sets it for its
 * surface (the desktop's contrast color or `--window-text` in a window).
 */

const LABEL_MAX_CHARS = 20

function truncateLabel(label: string, selected: boolean): string {
  if (selected || label.length <= LABEL_MAX_CHARS)
    return label
  return `${label.slice(0, LABEL_MAX_CHARS - 1).trimEnd()}…`
}

// Approximates the Win98 selected-icon blue blend without a second asset.
const SELECTED_ICON_FILTER = 'brightness-50 sepia hue-rotate-180 saturate-200'

export interface IconTileProps {
  /** Rendered icon (an `<img>` or icon component), 32px for tiles, 16px for rows. */
  icon: ReactNode
  label: string
  selected: boolean
  /**
   * `tile` = icon above a centered, wrapping label (desktop, Large Icons).
   * `row` = icon beside a single-line truncated label (Small Icons, List).
   */
  variant?: 'tile' | 'row'
  /** Replaces the label text (e.g. an inline rename input). */
  labelSlot?: ReactNode
  /** Background color for an unselected label (used by desktop icons). */
  labelBackgroundColor?: string
  /** Extra classes on the tile container (e.g. drag opacity). */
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
