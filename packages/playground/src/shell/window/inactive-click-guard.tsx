import type { ReactNode } from 'react'
import { useRef } from 'react'
import { useProcess } from '../../contexts/process/hooks'

interface InactiveClickGuardProps {
  windowId: string
  children: ReactNode
  className?: string
}

export function InactiveClickGuard({
  windowId,
  children,
  className,
}: InactiveClickGuardProps): React.ReactElement {
  const win = useProcess(windowId)
  const isActive = win?.isActive ?? true
  const suppressRef = useRef(false)

  return (
    <div
      className={className}
      onPointerDownCapture={() => {
        suppressRef.current = !isActive
      }}
      onMouseDownCapture={(e) => {
        if (suppressRef.current) {
          e.preventDefault()
          e.stopPropagation()
        }
      }}
      onClickCapture={(e) => {
        if (suppressRef.current) {
          e.preventDefault()
          e.stopPropagation()
          suppressRef.current = false
        }
      }}
    >
      {children}
    </div>
  )
}
