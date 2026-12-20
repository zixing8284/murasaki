import type { ReactElement, ReactNode } from 'react'
import type { CursorSchemeId } from '../../lib/cursor-scheme'
import { usePersistedStore } from '../../lib/react/use-persisted-store'
import { applyCursorScheme, cursorSchemeStore } from './apply'
import { CursorSchemeContext } from './context'

export function CursorSchemeProvider({ children }: { children: ReactNode }): ReactElement {
  const [schemeId] = usePersistedStore(cursorSchemeStore)

  const setSchemeId = (id: CursorSchemeId): void => {
    applyCursorScheme(id)
    cursorSchemeStore.set(id)
  }

  return <CursorSchemeContext value={{ schemeId, setSchemeId }}>{children}</CursorSchemeContext>
}
