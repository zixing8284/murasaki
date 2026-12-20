import { useEffect, useEffectEvent, useLayoutEffect } from 'react'
import { onlyCleanup } from './only-cleanup'

type Cleanup = void | (() => void)

export function useSync<T>(value: T, sink: (value: T) => Cleanup): void {
  const push = useEffectEvent(sink)

  useEffect(() => onlyCleanup(push(value)), [value])
}

export function useLayoutSync<T>(value: T, sink: (value: T) => Cleanup): void {
  const push = useEffectEvent(sink)

  useLayoutEffect(() => onlyCleanup(push(value)), [value])
}
