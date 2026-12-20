import type { SystemCursorKind } from './types'
import { use } from 'react'
import { useSync } from '../../lib/react/use-sync'
import { SystemCursorContext } from './context'

export function useSystemBusy(active: boolean, kind: SystemCursorKind): void {
  const ctx = use(SystemCursorContext)
  if (!ctx) {
    throw new Error('useSystemBusy must be used within a <SystemCursorProvider>')
  }
  const { register } = ctx

  useSync(
    active
      ? kind
      : null,
    activeKind => activeKind
      ? register(activeKind)
      : undefined,
  )
}
