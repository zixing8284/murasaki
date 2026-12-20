import type { ProcessContextActions, ProcessContextState } from './types'
import { createContext } from 'react'

export const ProcessStateContext = createContext<ProcessContextState | null>(null)

export const ProcessActionsContext = createContext<ProcessContextActions | null>(null)
