import type { ColorWindowHostValue } from './color-window-host-context'
import { useProcess, useProcessActions, useProcesses } from '../../../contexts/process/hooks'
import { ColorWindowHostContext } from './color-window-host-context'

interface ColorWindowHostProps {
  windowId: string
  children: React.ReactNode
}

/**
 * Lets the Color window opened from a process window stack, activate and
 * deactivate together with that window.
 */
export function ColorWindowHost({ windowId, children }: ColorWindowHostProps): React.ReactElement {
  const win = useProcess(windowId)
  const { processes, container } = useProcesses()
  const actions = useProcessActions()

  const value: ColorWindowHostValue = {
    container: processes[windowId]?.componentWindow ?? container,
    zIndex: win?.zIndex ?? 1,
    active: win?.isActive ?? true,
    onActivate: () => actions.activate(windowId),
  }

  return (
    <ColorWindowHostContext value={value}>
      {children}
    </ColorWindowHostContext>
  )
}
