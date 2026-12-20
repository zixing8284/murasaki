import type { RefObject } from 'react'
import { useRef, useState } from 'react'
import { CELL_HEIGHT, DESKTOP_PADDING, ROW_GAP } from '../../contexts/desktop-layout/context'

export interface UseDesktopGridRowsReturn {
  desktopRef: RefObject<HTMLDivElement | null>
  desktopEl: HTMLDivElement | null
  gridRows: number
  setGridEl: (el: HTMLDivElement | null) => (() => void) | void
}

export function useDesktopGridRows(gridRef: RefObject<HTMLElement | null>): UseDesktopGridRowsReturn {
  const [gridRows, setGridRows] = useState(10)
  const desktopRef = useRef<HTMLDivElement>(null)
  const [desktopEl, setDesktopEl] = useState<HTMLDivElement | null>(null)

  const setGridEl = (el: HTMLDivElement | null): (() => void) | void => {
    if (!el)
      return
    desktopRef.current = el
    setDesktopEl(el)
    gridRef.current = el

    const computeRows = (): void => {
      const availableHeight = el.clientHeight - DESKTOP_PADDING * 2
      setGridRows(Math.max(1, Math.floor((availableHeight + ROW_GAP) / (CELL_HEIGHT + ROW_GAP))))
    }
    computeRows()
    const observer = new ResizeObserver(computeRows)
    observer.observe(el)

    return () => {
      observer.disconnect()
      gridRef.current = null
    }
  }

  return {
    desktopRef,
    desktopEl,
    gridRows,
    setGridEl,
  }
}
