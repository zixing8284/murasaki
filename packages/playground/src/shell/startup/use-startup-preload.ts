import { useState } from 'react'
import { fetchAssetManifest, preloadImages, tierPaths } from '../../lib/asset-provisioner'
import { isImageAsset } from '../../lib/asset-tiers'
import { uniquePaths } from '../../lib/playground-assets'
import { useMountEffect } from '../../lib/react/use-mount-effect'
import { delay } from '../../lib/timing'

const CRITICAL_CONCURRENCY = 8
const WARM_CONCURRENCY = 4
const MIN_SPLASH_MS = 2460
const CRITICAL_BUDGET_MS = 8000

export type StartupPhase = 'manifest' | 'critical' | 'ready' | 'warm'

export interface StartupPreloadState {
  phase: StartupPhase
  ready: boolean
  loaded: number
  total: number
  currentAsset: string | null
  errors: string[]
}

const INITIAL_STATE: StartupPreloadState = {
  phase: 'manifest',
  ready: false,
  loaded: 0,
  total: 0,
  currentAsset: null,
  errors: [],
}

export function useStartupPreload(): StartupPreloadState {
  const [state, setState] = useState<StartupPreloadState>(INITIAL_STATE)

  useMountEffect(() => {
    let mounted = true
    const controller = new AbortController()

    void (async () => {
      const manifest = await fetchAssetManifest(controller.signal)
      const critical = uniquePaths(tierPaths(manifest, 'critical')).filter(isImageAsset)
      const seen = new Set(critical)
      const warm = uniquePaths(tierPaths(manifest, 'warm')).filter(path => isImageAsset(path) && !seen.has(path))
      const start = performance.now()
      let loaded = 0

      if (!mounted || controller.signal.aborted)
        return

      setState(prev => ({
        ...prev,
        phase: 'critical',
        loaded: 0,
        total: critical.length,
        currentAsset: critical[0] ?? null,
      }))

      const criticalRun = preloadImages(critical, {
        signal: controller.signal,
        concurrency: CRITICAL_CONCURRENCY,
        onComplete: (path, error) => {
          loaded += 1
          if (!mounted)
            return
          setState(prev => ({
            ...prev,
            loaded: Math.min(loaded, critical.length),
            currentAsset: path,
            errors: error
              ? [...prev.errors, path]
              : prev.errors,
          }))
        },
      })

      const elapsed = performance.now() - start
      const minWait = delay(Math.max(0, MIN_SPLASH_MS - elapsed))
      await Promise.all([
        minWait,
        Promise.race([
          criticalRun,
          delay(CRITICAL_BUDGET_MS),
        ]),
      ])

      if (!mounted || controller.signal.aborted)
        return

      setState(prev => ({
        ...prev,
        phase: 'ready',
        ready: true,
        currentAsset: null,
      }))

      void criticalRun.then(async () => {
        if (!mounted || controller.signal.aborted || warm.length === 0)
          return
        setState(prev => ({ ...prev, phase: 'warm' }))
        await preloadImages(warm, {
          signal: controller.signal,
          concurrency: WARM_CONCURRENCY,
        })
      })
    })()

    return () => {
      mounted = false
      controller.abort()
    }
  })

  return state
}
