import type { ReactNode } from 'react'
import type { ProcessState } from './functions'
import type { ProcessContextState } from './types'
import { useState } from 'react'
import { ProcessActionsContext, ProcessStateContext } from './context'
import { createProcessActions, INITIAL_PROCESS_STATE } from './functions'

export function ProcessProvider({ children }: { children: ReactNode }): React.ReactElement {
  const [state, setState] = useState<ProcessState>(INITIAL_PROCESS_STATE)

  const actions = createProcessActions(setState)

  const stateValue: ProcessContextState = {
    processes: state.processes,
    foregroundId: state.foregroundId,
    stackOrder: state.stackOrder,
    container: state.container,
  }

  return (
    <ProcessActionsContext value={actions}>
      <ProcessStateContext value={stateValue}>
        {children}
      </ProcessStateContext>
    </ProcessActionsContext>
  )
}
