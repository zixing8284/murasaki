export type Cancel = () => void

export function scheduleTimeout(run: () => void, delayMs: number): Cancel {
  const id = window.setTimeout(run, delayMs)
  return () => window.clearTimeout(id)
}

export function scheduleInterval(run: () => void, intervalMs: number): Cancel {
  const id = window.setInterval(run, intervalMs)
  return () => window.clearInterval(id)
}

export function scheduleFrame(run: (time: number) => void): Cancel {
  const id = window.requestAnimationFrame(run)
  return () => window.cancelAnimationFrame(id)
}

export function scheduleIdle(run: () => void, timeoutMs: number): Cancel {
  if (typeof window.requestIdleCallback !== 'function')
    return scheduleTimeout(run, 0)
  const id = window.requestIdleCallback(run, { timeout: timeoutMs })
  return () => window.cancelIdleCallback(id)
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    scheduleTimeout(resolve, ms)
  })
}
