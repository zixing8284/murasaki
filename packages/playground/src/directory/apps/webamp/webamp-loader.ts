import type { RefObject } from 'react'
import type { WebampCI } from './functions'
import { useState } from 'react'
import { useLatest } from '../../../lib/react/use-latest'
import { useMountEffect } from '../../../lib/react/use-mount-effect'
import { scheduleFrame } from '../../../lib/timing'
import {
  bindWebampDropGuards,
  centerPosition,
  computeStackPositions,
  DEFAULT_INITIAL_TRACKS,
  DEFAULT_SKINS,
  getWebampElement,
  loadWebampScript,
  readStoredSkinMuseumInitialSkin,
  WEBAMP_INTERNAL_Z_INDEX,
} from './functions'
import { readStoredMainPosition } from './webamp-persistence'

export interface UseWebampLoaderCallbacks {
  onClose: () => void
  onMinimize: () => void
  onTitleChange: (title: string) => void
}

function closeQuietly(webamp: WebampCI | null): void {
  try {
    webamp?.close()
  }
  catch {

  }
}

export function useWebampLoader(
  containerRef: RefObject<HTMLDivElement | null>,
  callbacks: UseWebampLoaderCallbacks,
): WebampCI | null {
  const [instance, setInstance] = useState<WebampCI | null>(null)
  const callbacksRef = useLatest(callbacks)

  useMountEffect(() => {
    const container = containerRef.current
    if (!container)
      return

    let disposed = false
    let webampRef: WebampCI | null = null
    const cleanups: Array<() => void> = []
    let removeDropGuards = (): void => {}

    loadWebampScript()
      .then((Webamp) => {
        if (disposed || !containerRef.current)
          return undefined

        const webamp = new Webamp({
          initialTracks: DEFAULT_INITIAL_TRACKS,
          initialSkin: readStoredSkinMuseumInitialSkin(),
          availableSkins: DEFAULT_SKINS,
          enableHotkeys: true,
          zIndex: WEBAMP_INTERNAL_Z_INDEX,
        })
        webampRef = webamp

        cleanups.push(webamp.onWillClose((cancel) => {
          cancel()
          callbacksRef.current.onClose()
        }))
        cleanups.push(webamp.onMinimize(() => {
          callbacksRef.current.onMinimize()
        }))
        cleanups.push(webamp.onTrackDidChange((track) => {
          if (!track) {
            callbacksRef.current.onTitleChange('Webamp')
            return
          }
          const { title, artist } = track.metaData ?? {}
          const display = [artist, title].filter(Boolean).join(' - ') || 'Webamp'
          callbacksRef.current.onTitleChange(display)
        }))

        return webamp.renderWhenReady(containerRef.current).then(() => {
          if (disposed)
            return

          const webampEl = getWebampElement()
          if (webampEl && containerRef.current && webampEl.parentElement !== containerRef.current)
            containerRef.current.append(webampEl)
          if (webampEl) {
            webampEl.style.position = 'absolute'
            webampEl.style.inset = '0'
          }

          webamp.store.dispatch({ type: 'CLOSE_WINDOW', windowId: 'equalizer' })
          webamp.store.dispatch({ open: false, type: 'ENABLE_MILKDROP' })

          cleanups.push(scheduleFrame(() => {
            if (disposed)
              return
            const main = readStoredMainPosition() ?? centerPosition(containerRef.current)
            webamp.store.dispatch({
              absolute: false,
              positions: computeStackPositions(main, containerRef.current),
              type: 'UPDATE_WINDOW_POSITIONS',
            })
          }))

          removeDropGuards = bindWebampDropGuards(webampEl)

          setInstance(webamp)
        })
      })
      .catch((err) => {
        console.error('[webamp] failed to initialise', err)
      })

    return () => {
      disposed = true
      removeDropGuards()
      cleanups.forEach(fn => fn())

      const webampEl = getWebampElement()
      if (webampEl && webampEl.parentElement && webampEl.parentElement !== document.body)
        document.body.append(webampEl)

      closeQuietly(webampRef)
      setInstance(null)
    }
  })

  return instance
}
