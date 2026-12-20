import { useEffect, useEffectEvent, useLayoutEffect } from 'react'
import { onlyCleanup } from './only-cleanup'

type Cleanup = void | (() => void)

export function useMountEffect(effect: () => Cleanup): void {
  const run = useEffectEvent(effect)

  useEffect(() => onlyCleanup(run()), [])
}

export function useLayoutMountEffect(effect: () => Cleanup): void {
  const run = useEffectEvent(effect)

  useLayoutEffect(() => onlyCleanup(run()), [])
}
