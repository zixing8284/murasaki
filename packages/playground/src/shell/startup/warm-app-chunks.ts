import type { Cancel } from '../../lib/timing'
import { getSystemAppChunkLoaders } from '../../contexts/process/directory'
import { scheduleIdle } from '../../lib/timing'

const WARM_CONCURRENCY = 2
const IDLE_TIMEOUT_MS = 2000

export function warmSystemAppChunks(): Cancel {
  const loaders = getSystemAppChunkLoaders()
  const cancels = new Set<Cancel>()
  let cancelled = false
  let cursor = 0

  const pump = (): void => {
    if (cancelled || cursor >= loaders.length)
      return
    const loader = loaders[cursor]
    cursor += 1
    const cancel = scheduleIdle(() => {
      cancels.delete(cancel)
      void loader()
        .catch(() => undefined)
        .finally(pump)
    }, IDLE_TIMEOUT_MS)
    cancels.add(cancel)
  }

  for (let i = 0; i < Math.min(WARM_CONCURRENCY, loaders.length); i += 1)
    pump()

  return () => {
    cancelled = true
    for (const cancel of cancels) cancel()
    cancels.clear()
  }
}
