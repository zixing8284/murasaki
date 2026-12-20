import { createContext } from 'react'

export interface TaskbarSettingsContextValue {
  smallStartIcons: boolean
  setSmallStartIcons: (value: boolean) => void
}

export const TaskbarSettingsContext = createContext<TaskbarSettingsContextValue | null>(null)
