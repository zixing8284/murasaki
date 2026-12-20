import type { RefObject } from 'react'
import type { GridLayout, GridPosition } from './storage'
import { createContext } from 'react'

export const CELL_WIDTH = 72
export const CELL_HEIGHT = 68
export const COLUMN_GAP = 4
export const ROW_GAP = 8
export const DESKTOP_PADDING = 8

export interface DesktopLayoutContextValue {
  positions: GridLayout
  setPosition: (id: string, pos: GridPosition) => void
  setPositions: (positions: GridLayout) => void
  getDefaultPosition: (index: number) => GridPosition
  gridRef: RefObject<HTMLElement | null>
}

export const DesktopLayoutContext = createContext<DesktopLayoutContextValue | null>(null)
