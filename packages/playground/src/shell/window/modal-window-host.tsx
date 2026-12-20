import type { ModalWindowHostValue } from './modal-window-host-context'
import { useRef, useState } from 'react'
import { useProcess, useProcessActions, useProcesses } from '../../contexts/process/hooks'
import { ModalWindowHostContext } from './modal-window-host-context'

interface ModalWindowHostProps {
  windowId: string
  children: React.ReactNode
}

export function ModalWindowHost({ windowId, children }: ModalWindowHostProps): React.ReactElement {
  const win = useProcess(windowId)
  const { processes, container } = useProcesses()
  const actions = useProcessActions()
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [blockCount, setBlockCount] = useState(0)

  const block = () => {
    setBlockCount(count => count + 1)
    return () => setBlockCount(count => count - 1)
  }

  const value: ModalWindowHostValue = {
    container: processes[windowId]?.componentWindow ?? container,
    zIndex: win?.zIndex ?? 1,
    active: win?.isActive ?? true,
    minimized: win?.process.minimized ?? false,
    onActivate: () => actions.activate(windowId),
    getOwnerFrame: () => rootRef.current?.closest<HTMLElement>('[data-window-frame]') ?? null,
    block,
  }

  return (
    <ModalWindowHostContext value={value}>
      <div ref={rootRef} className="contents" inert={blockCount > 0}>
        {children}
      </div>
    </ModalWindowHostContext>
  )
}
