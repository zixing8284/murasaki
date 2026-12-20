import { useEffect, useEffectEvent } from 'react'
import { scheduleFrame } from '../timing'

export function useFrameLoop(callback: (time: number) => void, active: boolean): void {
  const onFrame = useEffectEvent(callback)

  useEffect(() => {
    if (!active)
      return
    let cancel = (): void => {}
    const tick = (time: number): void => {
      onFrame(time)
      cancel = scheduleFrame(tick)
    }
    cancel = scheduleFrame(tick)
    return () => cancel()
  }, [active])
}
