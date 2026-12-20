import type { ReactElement, ReactNode } from 'react'
import { createPersistedStore, PLAYGROUND_STORAGE_KEYS } from '../../lib/persistence'
import { usePersistedStore } from '../../lib/react/use-persisted-store'
import { TaskbarSettingsContext } from './context'

const smallStartIconsStore = createPersistedStore<boolean>({
  key: PLAYGROUND_STORAGE_KEYS.taskbarSmallStartIcons,
  fallback: false,
  decode: raw => raw === '1',
  encode: value => value
    ? '1'
    : '0',
})

export function TaskbarSettingsProvider({ children }: { children: ReactNode }): ReactElement {
  const [smallStartIcons, setSmallStartIcons] = usePersistedStore(smallStartIconsStore)

  return <TaskbarSettingsContext value={{ smallStartIcons, setSmallStartIcons }}>{children}</TaskbarSettingsContext>
}
