import type { SystemCursorActions } from './types'
import { createContext } from 'react'

export const SystemCursorContext = createContext<SystemCursorActions | null>(null)
