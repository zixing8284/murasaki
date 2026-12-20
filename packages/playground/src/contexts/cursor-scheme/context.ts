import type { CursorSchemeId } from '../../lib/cursor-scheme'
import { createContext } from 'react'

export interface CursorSchemeContextValue {
  schemeId: CursorSchemeId
  setSchemeId: (id: CursorSchemeId) => void
}

export const CursorSchemeContext = createContext<CursorSchemeContextValue | null>(null)
