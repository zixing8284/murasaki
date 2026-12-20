import type { ReactNode } from 'react'
import type { GridLayout, GridPosition } from './storage'
import { useRef, useState } from 'react'
import { DesktopLayoutContext } from './context'
import { loadLayout, saveLayout } from './storage'

const getDefaultPosition = (index: number): GridPosition => ({ col: 1, row: index + 1 })

export function DesktopLayoutProvider({ children }: { children: ReactNode }): React.ReactElement {
  const [storedPositions, setStoredPositions] = useState<GridLayout>(loadLayout)
  const latestPositionsRef = useRef(storedPositions)
  const gridRef = useRef<HTMLElement | null>(null)

  const commit = (next: GridLayout): void => {
    latestPositionsRef.current = next
    setStoredPositions(next)
    saveLayout(next)
  }

  const setPosition = (id: string, pos: GridPosition): void => {
    commit({ ...latestPositionsRef.current, [id]: pos })
  }

  const setPositions = (updates: GridLayout): void => {
    commit({
      ...latestPositionsRef.current,
      ...updates,
    })
  }

  const value = {
    positions: storedPositions,
    setPosition,
    setPositions,
    getDefaultPosition,
    gridRef,
  }

  return <DesktopLayoutContext value={value}>{children}</DesktopLayoutContext>
}
