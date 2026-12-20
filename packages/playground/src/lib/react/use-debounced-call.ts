import type { Cancel } from '../timing'
import { useRef } from 'react'
import { scheduleTimeout } from '../timing'
import { useMountEffect } from './use-mount-effect'

export interface DebouncedCall {
  call: (run: () => void) => void
  cancel: () => void
}

export function useDebouncedCall(delayMs: number): DebouncedCall {
  const cancelPendingRef = useRef<Cancel | undefined>(undefined)

  const cancel = (): void => {
    cancelPendingRef.current?.()
    cancelPendingRef.current = undefined
  }

  const call = (run: () => void): void => {
    cancel()
    cancelPendingRef.current = scheduleTimeout(() => {
      cancelPendingRef.current = undefined
      run()
    }, delayMs)
  }

  useMountEffect(() => cancel)

  return { call, cancel }
}
