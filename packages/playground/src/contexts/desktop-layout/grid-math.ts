import type { GridLayout, GridPosition } from './storage'

export interface GridDropDelta {
  dCol: number
  dRow: number
  cols: number
  rows: number
}

function pxToNum(value: string): number {
  const n = Number.parseFloat(value)
  return Number.isFinite(n)
    ? n
    : 0
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max)
}

export function calcGridDropTarget(
  gridEl: HTMLElement | null,
  origin: GridPosition,
  dx: number,
  dy: number,
): GridPosition | null {
  const delta = calcGridDropDelta(gridEl, dx, dy)
  if (!delta)
    return null

  return {
    col: clamp(origin.col + delta.dCol, 1, delta.cols),
    row: clamp(origin.row + delta.dRow, 1, delta.rows),
  }
}

export function calcGridDropDelta(
  gridEl: HTMLElement | null,
  dx: number,
  dy: number,
): GridDropDelta | null {
  if (!gridEl)
    return null

  const cs = window.getComputedStyle(gridEl)
  const cols = cs.getPropertyValue('grid-template-columns').split(' ')
  const rows = cs.getPropertyValue('grid-template-rows').split(' ')
  const cellW = pxToNum(cols[0] ?? '')
  const cellH = pxToNum(rows[0] ?? '')
  if (cellW <= 0 || cellH <= 0)
    return null

  const colGap = pxToNum(cs.getPropertyValue('column-gap'))
  const rowGap = pxToNum(cs.getPropertyValue('row-gap'))

  const dCol = Math.round(dx / (cellW + colGap))
  const dRow = Math.round(dy / (cellH + rowGap))

  return {
    dCol,
    dRow,
    cols: cols.length,
    rows: rows.length,
  }
}

export function resolveDesktopLayout(
  ids: readonly string[],
  stored: GridLayout,
  rows: number,
): GridLayout {
  const maxRow = Math.max(1, rows)
  const result: GridLayout = {}
  const occupied = new Set<string>()
  const cellKey = (col: number, row: number): string => `${col}:${row}`

  for (const id of ids) {
    const pos = stored[id]
    if (!pos || pos.col < 1 || pos.row < 1 || pos.row > maxRow)
      continue
    const key = cellKey(pos.col, pos.row)
    if (occupied.has(key))
      continue
    occupied.add(key)
    result[id] = { col: pos.col, row: pos.row }
  }

  let col = 1
  let row = 1
  const takeFreeCell = (): GridPosition => {
    for (;;) {
      if (row > maxRow) {
        row = 1
        col += 1
      }
      const key = cellKey(col, row)
      if (!occupied.has(key)) {
        occupied.add(key)
        const cell = { col, row }
        row += 1
        return cell
      }
      row += 1
    }
  }

  for (const id of ids) {
    if (!result[id])
      result[id] = takeFreeCell()
  }

  return result
}
