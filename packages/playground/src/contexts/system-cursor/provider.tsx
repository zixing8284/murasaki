import type { ReactNode } from 'react'
import type { SystemCursorKind } from './types'
import { useState } from 'react'
import { useDatasetValue } from '../../lib/react/use-dataset-value'
import { useProcesses } from '../process/hooks'
import { SystemCursorContext } from './context'

interface CursorCounts {
  working: number
  busy: number
}

const EMPTY_COUNTS: CursorCounts = { working: 0, busy: 0 }

function resolveCursor(counts: CursorCounts): SystemCursorKind | '' {
  if (counts.busy > 0)
    return 'busy'
  if (counts.working > 0)
    return 'working'
  return ''
}

export function SystemCursorProvider({ children }: { children: ReactNode }): React.ReactElement {
  const { container } = useProcesses()
  const [counts, setCounts] = useState<CursorCounts>(EMPTY_COUNTS)

  const actions = {
    register(kind: SystemCursorKind): () => void {
      setCounts(prev => ({ ...prev, [kind]: prev[kind] + 1 }))
      let released = false
      return () => {
        if (released)
          return
        released = true
        setCounts(prev => ({
          ...prev,
          [kind]: Math.max(0, prev[kind] - 1),
        }))
      }
    },
  }

  useDatasetValue(container, 'desktopCursor', resolveCursor(counts))

  return (
    <SystemCursorContext value={actions}>
      {children}
    </SystemCursorContext>
  )
}
