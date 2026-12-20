import { useEffect, useEffectEvent } from 'react'
import { scheduleInterval } from '../timing'

export function useInterval(callback: () => void, intervalMs: number | null): void {
  const onTick = useEffectEvent(callback)

  useEffect(() => {
    if (intervalMs === null)
      return
    return scheduleInterval(onTick, intervalMs)
  }, [intervalMs])
}
