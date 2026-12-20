import type { Track } from '../media-manager'
import { useLatest } from '../../../../lib/react/use-latest'
import { useSync } from '../../../../lib/react/use-sync'

interface MediaSessionOptions {
  track: Track | null
  playing: boolean
  currentTime: number
  duration: number
  playbackRate: number
  play: () => void
  pause: () => void
  previous: () => void
  next: () => void
  seek: (time: number) => void
}

function updatePosition(session: MediaSession, state?: MediaPositionState): void {
  if (!('setPositionState' in session))
    return
  try {
    session.setPositionState(state)
  }
  catch (error) {
    console.warn('Could not update Media Session position:', error)
  }
}

export function useMediaSession(options: MediaSessionOptions): void {
  const callbacksRef = useLatest(options)
  const { track, playing, currentTime, duration, playbackRate } = options

  useSync(track !== null, (hasTrack) => {
    if (!hasTrack || !('mediaSession' in navigator))
      return
    const session = navigator.mediaSession
    const handlers: Array<[MediaSessionAction, MediaSessionActionHandler]> = [
      [
        'play',
        () => callbacksRef.current.play(),
      ],
      [
        'pause',
        () => callbacksRef.current.pause(),
      ],
      [
        'previoustrack',
        () => callbacksRef.current.previous(),
      ],
      [
        'nexttrack',
        () => callbacksRef.current.next(),
      ],
      [
        'seekto',
        (details) => {
          if (details.seekTime != null)
            callbacksRef.current.seek(details.seekTime)
        },
      ],
    ]
    for (const [action, handler] of handlers) {
      try {
        session.setActionHandler(action, handler)
      }
      catch (error) {
        console.warn(`Media Session action ${action} is unavailable:`, error)
      }
    }
    return () => {
      for (const [action] of handlers) {
        try {
          session.setActionHandler(action, null)
        }
        catch (error) {
          console.warn(`Could not clear Media Session action ${action}:`, error)
        }
      }
      session.metadata = null
      session.playbackState = 'none'
      updatePosition(session)
    }
  })

  useSync(track, (current) => {
    if (!current || !('mediaSession' in navigator))
      return
    if (typeof MediaMetadata === 'undefined')
      return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title,
      artist: current.artist,
      album: current.album,
      artwork: current.artwork
        ? [
            { src: current.artwork },
          ]
        : [],
    })
  })

  useSync(
    track
      ? playing
      : null,
    (isPlaying) => {
      if (isPlaying !== null && 'mediaSession' in navigator)
        navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused'
    },
  )

  useSync(
    track
      ? `${currentTime}|${duration}|${playbackRate}`
      : null,
    (positionKey) => {
      if (positionKey === null || !('mediaSession' in navigator))
        return
      if (!Number.isFinite(duration) || duration <= 0) {
        updatePosition(navigator.mediaSession)
        return
      }
      updatePosition(navigator.mediaSession, {
        duration,
        playbackRate,
        position: Math.max(0, Math.min(Number.isFinite(currentTime)
          ? currentTime
          : 0, duration)),
      })
    },
  )
}
