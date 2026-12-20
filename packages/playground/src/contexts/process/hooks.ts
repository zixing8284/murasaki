import type {
  Process,
  ProcessContextActions,
  ProcessContextState,
  ProcessContextValue,
  ProcessLaunch,
} from './types'
import { use } from 'react'
import { ProcessActionsContext, ProcessStateContext } from './context'

function useProcessState(): ProcessContextState {
  const ctx = use(ProcessStateContext)
  if (!ctx) {
    throw new Error('useProcesses / useProcess must be used within a <ProcessProvider>')
  }
  return ctx
}

export function useProcesses(): ProcessContextValue {
  const state = useProcessState()
  const actions = useProcessActions()
  return {
    ...state,
    ...actions,
  }
}

export function useProcess(id: string): {
  process: Process
  isActive: boolean
  zIndex: number
} | null {
  const { processes, foregroundId, stackOrder } = useProcessState()
  const process = processes[id]
  if (!process)
    return null
  return {
    process,
    isActive: foregroundId === id,
    zIndex: stackOrder.indexOf(id) + 1,
  }
}

export function useProcessActions(): ProcessContextActions {
  const ctx = use(ProcessActionsContext)
  if (!ctx) {
    throw new Error('useProcessActions must be used within a <ProcessProvider>')
  }
  return ctx
}

export function useProcessLaunch(id: string): ProcessLaunch | null {
  const { processes } = useProcessState()
  return processes[id]?.launch ?? null
}

export function useProcessList(): (Process & { id: string })[] {
  const { processes } = useProcessState()
  return Object.entries(processes)
    .filter(([, proc]) => !proc.ephemeral)
    .map(([id, proc]) => ({ ...proc, id }))
}
