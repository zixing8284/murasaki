import { assetPath } from '../../../lib/asset-path'

export interface RufflePlayerElement extends HTMLElement {
  config: Record<string, unknown>
  load: (options: string | { url: string }) => void
}

interface RuffleSource {
  createPlayer: () => RufflePlayerElement
}

interface RufflePlayerApi {
  newest: () => RuffleSource | null
}

declare global {
  interface Window {
    RufflePlayer?: RufflePlayerApi
  }
}

const RUFFLE_SCRIPT = '/programs/entertainment/ruffle/ruffle.js'

let loaderPromise: Promise<RuffleSource> | null = null

export function loadRuffle(): Promise<RuffleSource> {
  loaderPromise ??= new Promise<RuffleSource>((resolve, reject) => {
    const existing = window.RufflePlayer?.newest()
    if (existing) {
      resolve(existing)
      return
    }
    const script = document.createElement('script')
    script.src = assetPath(RUFFLE_SCRIPT)
    script.onload = () => {
      const source = window.RufflePlayer?.newest()
      if (source)
        resolve(source)
      else
        reject(new Error('Ruffle loaded but exposed no player source'))
    }
    script.onerror = () => reject(new Error('Failed to load the Ruffle runtime'))
    document.head.appendChild(script)
  })
  return loaderPromise
}
