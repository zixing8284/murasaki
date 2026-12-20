import { useEffect, useEffectEvent } from 'react'

interface KeyedLoadHandlers<T> {
  onLoad: (value: T) => void
  onError?: (error: unknown) => void
  dispose?: (value: T) => void
}

export function useKeyedLoad<T>(key: string | null, load: (signal: AbortSignal) => Promise<T>, handlers: KeyedLoadHandlers<T>): void {
  const run = useEffectEvent(load)
  const onLoad = useEffectEvent(handlers.onLoad)
  const onError = useEffectEvent((error: unknown) => handlers.onError?.(error))
  const dispose = useEffectEvent((value: T) => handlers.dispose?.(value))

  useEffect(() => {
    if (key === null)
      return
    const controller = new AbortController()
    const loaded: T[] = []

    run(controller.signal).then((value) => {
      if (controller.signal.aborted) {
        dispose(value)
        return
      }
      loaded.push(value)
      onLoad(value)
    }).catch((error: unknown) => {
      if (!controller.signal.aborted)
        onError(error)
    })

    return () => {
      controller.abort()
      for (const value of loaded) dispose(value)
    }
  }, [key])
}
