import type { RefObject } from 'react'
import type { MediaState, Track } from './media-manager'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { formatTime } from './format-time'
import { MediaManager } from './media-manager'

export type { Track } from './media-manager'

// Singleton pattern from murasaki-old
let singletonManager: MediaManager | null = null
let singletonRefCount = 0

function acquireManager(): MediaManager {
  if (!singletonManager) {
    singletonManager = new MediaManager()
  }
  singletonRefCount++
  return singletonManager
}

function releaseManager(): void {
  if (singletonRefCount > 0) {
    singletonRefCount--
    if (singletonRefCount === 0 && singletonManager) {
      singletonManager.destroy()
      singletonManager = null
    }
  }
}

const VIDEO_EXTENSIONS = /\.(?:mp4|webm|ogv|mov|avi|mkv)$/i
const ACCEPTED_MEDIA_TYPES = 'audio/*,video/*'

function detectTrackType(file?: File): 'audio' | 'video' {
  if (file) {
    if (file.type.startsWith('video/'))
      return 'video'
    if (file.type.startsWith('audio/'))
      return 'audio'
    return VIDEO_EXTENSIONS.test(file.name)
      ? 'video'
      : 'audio'
  }
  return 'audio'
}

let nextLocalId = 1

interface PlayerState {
  playlist: Track[]
  currentIndex: number
  shuffle: boolean
  repeat: 'off' | 'one' | 'all'
  playOrderIndices: number[]
}

interface LocalImportError {
  fileName: string
  message: string
}

export interface UseMediaPlayerResult {
  isPlaying: boolean
  loading: boolean
  importing: boolean
  errorMessage: string | null
  localImportError: LocalImportError | null
  currentTime: number
  duration: number
  currentTrack: Track | null
  progress: number
  formattedCurrentTime: string
  formattedDuration: string
  hasVideo: boolean
  videoWidth: number
  videoHeight: number
  playbackRate: number
  volume: number
  muted: boolean
  playlist: Track[]
  currentIndex: number
  shuffle: boolean
  repeat: 'off' | 'one' | 'all'
  mediaRefCallback: (el: HTMLVideoElement | null) => void
  fileInputRef: RefObject<HTMLInputElement | null>
  playTrack: (track: Track) => void
  togglePlay: () => void
  stop: () => void
  next: () => void
  previous: () => void
  seek: (time: number) => void
  seekByPercentage: (percentage: number) => void
  toggleShuffle: () => void
  cycleRepeat: () => void
  setRepeat: (mode: 'off' | 'one' | 'all') => void
  setVolume: (level: number) => void
  toggleMute: () => void
  setPlaybackRate: (rate: number) => void
  loadLocalFile: (file: File, options?: { replacePlaylist?: boolean }) => void
  addLocalFiles: (files: File[]) => void
  cancelImport: () => void
  reportImportError: (fileName: string, message: string) => void
  removeTrack: (track: Track) => void
  clearPlaylist: () => void
  clearLocalImportError: () => void
  openFilePicker: () => void
  getMediaElement: () => HTMLMediaElement | null
  acceptedMediaTypes: string
}

const LOCAL_MEDIA_PROBE_TIMEOUT_MS = 4000

function canPlayMime(type: string, trackType: 'audio' | 'video'): boolean {
  const mime = type.trim()
  if (!mime)
    return true
  const mediaEl = document.createElement(trackType)
  return mediaEl.canPlayType(mime) !== ''
}

async function probeLocalMediaFile(file: File, trackType: 'audio' | 'video'): Promise<string | null> {
  if (!canPlayMime(file.type, trackType)) {
    return `This browser does not report support for ${file.type}.`
  }

  return await new Promise<string | null>((resolve) => {
    const probeUrl = URL.createObjectURL(file)
    const mediaEl = document.createElement(trackType)
    let settled = false
    let timeoutId: number | undefined

    function cleanup(): void {
      mediaEl.removeEventListener('loadedmetadata', onLoadedMetadata)
      mediaEl.removeEventListener('error', onError)
      mediaEl.removeEventListener('stalled', onStalled)
      mediaEl.removeEventListener('abort', onAbort)
      if (timeoutId != null)
        window.clearTimeout(timeoutId)
      mediaEl.pause()
      mediaEl.removeAttribute('src')
      mediaEl.load()
      URL.revokeObjectURL(probeUrl)
    }

    function finish(error: string | null): void {
      if (settled)
        return
      settled = true
      cleanup()
      resolve(error)
    }

    function onLoadedMetadata(): void {
      finish(null)
    }

    function onError(): void {
      finish(trackType === 'video'
        ? 'This video could not be decoded in this browser. The MP4 codec may be unsupported in Firefox.'
        : 'This audio file could not be decoded in this browser.')
    }

    function onStalled(): void {
      finish('The browser could not read metadata for this media file.')
    }

    function onAbort(): void {
      finish('Media loading was interrupted before playback started.')
    }

    timeoutId = window.setTimeout(() => {
      finish('Timed out while checking media compatibility. The file may be encoded with an unsupported codec.')
    }, LOCAL_MEDIA_PROBE_TIMEOUT_MS)

    mediaEl.preload = 'metadata'
    mediaEl.addEventListener('loadedmetadata', onLoadedMetadata)
    mediaEl.addEventListener('error', onError)
    mediaEl.addEventListener('stalled', onStalled)
    mediaEl.addEventListener('abort', onAbort)
    mediaEl.src = probeUrl
    mediaEl.load()
  })
}

export function useMediaPlayer(): UseMediaPlayerResult {
  const [mediaState, setMediaState] = useState<MediaState | null>(null)
  const [localImportError, setLocalImportError] = useState<LocalImportError | null>(null)
  const [importing, setImporting] = useState(false)
  const [model, setModel] = useState<PlayerState>(() => ({
    playlist: [],
    currentIndex: -1,
    shuffle: false,
    repeat: 'off',
    playOrderIndices: [],
  }))
  const managerRef = useRef<MediaManager | null>(null)
  const mediaRef = useRef<HTMLVideoElement | null>(null)
  const objectUrlsRef = useRef<Set<string>>(new Set())
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const localImportSeqRef = useRef(0)
  const modelRef = useRef(model)

  useLayoutEffect(() => {
    modelRef.current = model
  }, [model])

  useEffect(() => {
    const manager = acquireManager()
    const objectUrls = objectUrlsRef.current
    const importSequence = localImportSeqRef
    managerRef.current = manager
    // Attach element if already mounted (ref callback fires before this effect)
    if (mediaRef.current) {
      manager.attachElement(mediaRef.current)
    }
    const unsubscribe = manager.subscribe((state) => {
      if (state.duration > 0 && state.currentTrack) {
        const currentTrackId = state.currentTrack.id
        const duration = state.duration
        setModel((prev) => {
          const trackIndex = prev.playlist.findIndex(t => t.id === currentTrackId)
          if (trackIndex === -1 || prev.playlist[trackIndex].duration === duration)
            return prev
          const newPlaylist = [...prev.playlist]
          newPlaylist[trackIndex] = { ...newPlaylist[trackIndex], duration }
          return { ...prev, playlist: newPlaylist }
        })
      }
      setMediaState(state)
    })
    return () => {
      importSequence.current++
      unsubscribe()
      managerRef.current = null
      releaseManager()
      // Revoke all object URLs on unmount
      for (const url of objectUrls) {
        URL.revokeObjectURL(url)
      }
      objectUrls.clear()
    }
  }, [])

  // Attach/detach the video element to the manager
  const mediaRefCallback = useCallback((el: HTMLVideoElement | null) => {
    mediaRef.current = el
    const manager = managerRef.current
    if (!manager)
      return
    if (el) {
      manager.attachElement(el)
    }
    else {
      manager.detachElement()
    }
  }, [])

  const playOrder = model.playOrderIndices.map(idx => model.playlist[idx])

  const getAdjacentTrackRef = useRef<(offset: number, ignoreRepeat: boolean) => Track | null>(null)

  const getAdjacentTrack = (offset: number, ignoreRepeat: boolean = false): Track | null => {
    if (playOrder.length === 0)
      return null

    const currentPlayOrderIndex = model.playOrderIndices.findIndex(
      idx => idx === model.currentIndex,
    )

    if (currentPlayOrderIndex === -1)
      return playOrder[0] ?? null

    const newPosition = currentPlayOrderIndex + offset

    if (offset > 0 && newPosition >= playOrder.length) {
      return ignoreRepeat || model.repeat === 'all'
        ? playOrder[0]
        : null
    }

    if (offset < 0 && newPosition < 0) {
      return ignoreRepeat || model.repeat === 'all'
        ? playOrder[playOrder.length - 1]
        : null
    }

    return playOrder[newPosition] ?? null
  }

  useLayoutEffect(() => {
    getAdjacentTrackRef.current = getAdjacentTrack
  })

  /** Play a track (from playlist double-click). Updates model index and starts playback. */
  const playTrack = (track: Track): void => {
    const manager = managerRef.current
    if (!manager)
      return
    const index = model.playlist.findIndex(t => t.id === track.id)
    if (index !== -1) {
      setModel(prev => ({ ...prev, currentIndex: index }))
    }
    manager.loadAndPlay(track)
  }

  /** Switch to an adjacent track (next/previous). Loads or plays depending on current state. */
  const switchTrack = (track: Track): void => {
    const index = model.playlist.findIndex(t => t.id === track.id)
    if (index === -1)
      return

    setModel(prev => ({ ...prev, currentIndex: index }))

    const manager = managerRef.current
    if (!manager)
      return
    if (mediaState?.isPlaying) {
      manager.loadAndPlay(track)
    }
    else {
      manager.loadTrack(track)
    }
  }

  // Handle track ended
  useEffect(() => {
    const manager = managerRef.current
    if (!manager)
      return

    manager.onTrackEnded = () => {
      if (model.repeat === 'one') {
        manager.seek(0)
        manager.play()
      }
      else {
        const nextTrack = getAdjacentTrackRef.current?.(1, false)
        if (nextTrack) {
          // Update model index before loading
          setModel((prev) => {
            const index = prev.playlist.findIndex(t => t.id === nextTrack.id)
            return index !== -1
              ? { ...prev, currentIndex: index }
              : prev
          })
          manager.loadAndPlay(nextTrack)
        }
      }
    }
  }, [model.repeat])

  const togglePlay = (): void => {
    const manager = managerRef.current
    if (!manager)
      return
    if (mediaState?.isPlaying) {
      manager.pause()
    }
    else if (mediaState?.currentTrack) {
      manager.play()
    }
  }

  const stop = (): void => {
    const manager = managerRef.current
    if (!manager)
      return
    manager.pause()
    manager.seek(0)
  }

  const next = (): void => {
    if (!playOrder.length)
      return
    const nextTrack = getAdjacentTrack(1, true)
    if (nextTrack)
      switchTrack(nextTrack)
  }

  const previous = (): void => {
    if (!playOrder.length)
      return
    if ((mediaState?.currentTime ?? 0) > 3) {
      managerRef.current?.seek(0)
      return
    }
    const prevTrack = getAdjacentTrack(-1, true)
    if (prevTrack)
      switchTrack(prevTrack)
  }

  const seek = (time: number): void => {
    managerRef.current?.seek(time)
  }

  const seekByPercentage = (percentage: number): void => {
    const duration = mediaState?.duration ?? 0
    if (duration > 0) {
      seek((percentage / 100) * duration)
    }
  }

  const loadLocalFiles = (files: File[], options?: { replacePlaylist?: boolean }): void => {
    const requestId = ++localImportSeqRef.current
    setLocalImportError(null)
    setImporting(true)

    void (async () => {
      const existingKeys = new Set(options?.replacePlaylist
        ? []
        : modelRef.current.playlist.map(track => track.fileKey))
      const accepted: Array<{ file: File, type: 'audio' | 'video', fileKey: string }> = []
      let firstError: LocalImportError | null = null
      let failed = 0
      let duplicates = 0

      for (const file of files) {
        const fileKey = JSON.stringify([file.name, file.size, file.lastModified])
        if (existingKeys.has(fileKey)) {
          duplicates++
          continue
        }
        existingKeys.add(fileKey)
        const type = detectTrackType(file)
        let error: string | null
        try {
          error = await probeLocalMediaFile(file, type)
        }
        catch (cause) {
          console.warn(`Could not check media file ${file.name}:`, cause)
          error = 'The browser could not check this media file.'
        }
        if (requestId !== localImportSeqRef.current)
          return
        if (error) {
          failed++
          firstError ??= { fileName: file.name, message: error }
          continue
        }
        accepted.push({ file, type, fileKey })
      }

      if (firstError) {
        const summary = [
          failed > 1
            ? `${failed} files could not be opened.`
            : '',
          duplicates
            ? `${duplicates} duplicate file(s) were skipped.`
            : '',
        ].filter(Boolean).join(' ')
        setLocalImportError({
          ...firstError,
          message: [firstError.message, summary].filter(Boolean).join(' '),
        })
      }
      else if (duplicates) {
        setLocalImportError({ fileName: '', message: `${duplicates} file(s) already in the playlist were skipped.` })
      }
      setImporting(false)
      if (!accepted.length)
        return

      if (options?.replacePlaylist) {
        managerRef.current?.clear()
        for (const url of objectUrlsRef.current)
          URL.revokeObjectURL(url)
        objectUrlsRef.current.clear()
      }

      const tracks = accepted.map(({ file, type, fileKey }) => {
        const url = URL.createObjectURL(file)
        objectUrlsRef.current.add(url)
        return {
          id: `local-${nextLocalId++}`,
          title: file.name.replace(/\.[^.]+$/, ''),
          url,
          type,
          fileKey,
        }
      })
      setModel((prev) => {
        const base = options?.replacePlaylist
          ? []
          : prev.playlist
        const playlist = [
          ...base,
          ...tracks,
        ]
        const order = options?.replacePlaylist
          ? []
          : [...prev.playOrderIndices]
        for (let index = base.length; index < playlist.length; index++) {
          const position = prev.shuffle
            ? index === base.length
              ? 0
              : 1 + Math.floor(Math.random() * order.length)
            : order.length
          order.splice(position, 0, index)
        }
        return {
          ...prev,
          playlist,
          currentIndex: base.length,
          playOrderIndices: order,
        }
      })
      managerRef.current?.loadAndPlay(tracks[0])

      void (async () => {
        for (const [index, item] of accepted.entries()) {
          if (item.type !== 'audio')
            continue
          try {
            const { parseBlob } = await import('music-metadata')
            const metadata = await parseBlob(item.file, { duration: false })
            const track = tracks[index]
            if (!objectUrlsRef.current.has(track.url))
              continue
            const picture = metadata.common.picture?.[0]
            const artwork = picture
              ? URL.createObjectURL(new Blob([
                  new Uint8Array(picture.data),
                ], { type: picture.format }))
              : undefined
            if (artwork)
              objectUrlsRef.current.add(artwork)
            setModel((prev) => {
              const trackIndex = prev.playlist.findIndex(entry => entry.id === track.id)
              if (trackIndex < 0)
                return prev
              const playlist = [...prev.playlist]
              playlist[trackIndex] = {
                ...playlist[trackIndex],
                title: metadata.common.title || track.title,
                artist: metadata.common.artist,
                album: metadata.common.album,
                artwork,
              }
              return { ...prev, playlist }
            })
          }
          catch (error) {
            console.warn(`Could not read metadata for ${item.file.name}:`, error)
          }
        }
      })()
    })()
  }

  const loadLocalFile = (file: File, options?: { replacePlaylist?: boolean }): void => {
    loadLocalFiles([file], options)
  }

  const cancelImport = (): void => {
    localImportSeqRef.current++
    setImporting(false)
  }

  const reportImportError = (fileName: string, message: string): void => {
    setLocalImportError({ fileName, message })
  }

  const releaseTrack = (track: Track): void => {
    for (const url of [track.url, track.artwork]) {
      if (url && objectUrlsRef.current.delete(url))
        URL.revokeObjectURL(url)
    }
  }

  const removeTrack = (track: Track): void => {
    const index = model.playlist.findIndex(item => item.id === track.id)
    if (index < 0)
      return
    const isCurrent = mediaState?.currentTrack?.id === track.id
    const nextTrack = isCurrent && model.playlist.length > 1
      ? getAdjacentTrack(1, true)
      : null
    if (isCurrent) {
      if (nextTrack && nextTrack.id !== track.id) {
        if (mediaState?.isPlaying)
          void managerRef.current?.loadAndPlay(nextTrack)
        else
          managerRef.current?.loadTrack(nextTrack)
      }
      else {
        managerRef.current?.clear()
      }
    }
    releaseTrack(track)
    setModel((prev) => {
      const removedIndex = prev.playlist.findIndex(item => item.id === track.id)
      if (removedIndex < 0)
        return prev
      const playlist = prev.playlist.filter(item => item.id !== track.id)
      const currentId = isCurrent ? nextTrack?.id : prev.playlist[prev.currentIndex]?.id
      return {
        ...prev,
        playlist,
        currentIndex: playlist.findIndex(item => item.id === currentId),
        playOrderIndices: prev.playOrderIndices.filter(i => i !== removedIndex).map(i => i > removedIndex
          ? i - 1
          : i),
      }
    })
  }

  const clearPlaylist = (): void => {
    cancelImport()
    managerRef.current?.clear()
    for (const url of objectUrlsRef.current)
      URL.revokeObjectURL(url)
    objectUrlsRef.current.clear()
    setModel(prev => ({
      ...prev,
      playlist: [],
      currentIndex: -1,
      playOrderIndices: [],
    }))
  }

  const clearLocalImportError = (): void => {
    setLocalImportError(null)
  }

  /** Open file picker to load local media */
  const openFilePicker = (): void => {
    fileInputRef.current?.click()
  }

  const toggleShuffle = (): void => {
    setModel((prev) => {
      const newShuffle = !prev.shuffle
      let playOrderIndices: number[]
      if (newShuffle) {
        const indices = Array.from({ length: prev.playlist.length }, (_, i) => i)
        for (let i = indices.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [indices[i], indices[j]] = [indices[j], indices[i]]
        }
        if (prev.currentIndex >= 0 && prev.currentIndex < prev.playlist.length) {
          const pos = indices.indexOf(prev.currentIndex)
          if (pos > 0) {
            indices.splice(pos, 1)
            indices.unshift(prev.currentIndex)
          }
        }
        playOrderIndices = indices
      }
      else {
        playOrderIndices = Array.from({ length: prev.playlist.length }, (_, i) => i)
      }
      return { ...prev, shuffle: newShuffle, playOrderIndices }
    })
  }

  const cycleRepeat = (): void => {
    setModel((prev) => {
      const modes = ['off', 'one', 'all'] as const
      const idx = modes.indexOf(prev.repeat)
      return { ...prev, repeat: modes[(idx + 1) % 3] }
    })
  }

  const setRepeat = (mode: 'off' | 'one' | 'all'): void => {
    setModel(prev => ({ ...prev, repeat: mode }))
  }

  const setVolume = (level: number): void => {
    managerRef.current?.setVolume(level)
  }

  const toggleMute = (): void => {
    const manager = managerRef.current
    if (!manager)
      return
    const state = manager.getState()
    manager.setMuted(!state.muted)
  }

  const setPlaybackRate = (rate: number): void => {
    managerRef.current?.setPlaybackRate(rate)
  }

  const progress = mediaState && mediaState.duration > 0
    ? (mediaState.currentTime / mediaState.duration) * 100
    : 0

  const currentTrack = model.playlist.find(track => track.id === mediaState?.currentTrack?.id) ?? mediaState?.currentTrack ?? null
  const hasVideo = mediaState?.hasVideo ?? false

  return {
    // Media state
    isPlaying: mediaState?.isPlaying ?? false,
    loading: (mediaState?.loading ?? false) || importing,
    importing,
    errorMessage: mediaState?.errorMessage ?? null,
    localImportError,
    currentTime: mediaState?.currentTime ?? 0,
    duration: mediaState?.duration ?? 0,
    currentTrack,
    progress,
    formattedCurrentTime: formatTime(mediaState?.currentTime ?? 0),
    formattedDuration: formatTime(mediaState?.duration ?? 0),
    hasVideo,
    videoWidth: mediaState?.videoWidth ?? 0,
    videoHeight: mediaState?.videoHeight ?? 0,
    playbackRate: mediaState?.playbackRate ?? 1,
    volume: mediaState?.volume ?? 100,
    muted: mediaState?.muted ?? false,

    // Model state
    playlist: model.playlist,
    currentIndex: model.currentIndex,
    shuffle: model.shuffle,
    repeat: model.repeat,

    // Refs
    mediaRefCallback,
    fileInputRef,

    // Actions
    playTrack,
    togglePlay,
    stop,
    next,
    previous,
    seek,
    seekByPercentage,
    toggleShuffle,
    cycleRepeat,
    setRepeat,
    setVolume,
    toggleMute,
    setPlaybackRate,
    loadLocalFile,
    addLocalFiles: files => loadLocalFiles(files),
    cancelImport,
    reportImportError,
    removeTrack,
    clearPlaylist,
    clearLocalImportError,
    openFilePicker,

    // Media element access (for audio visualizer)
    getMediaElement: (): HTMLMediaElement | null => managerRef.current?.getMediaElement() ?? null,

    // Constants
    acceptedMediaTypes: ACCEPTED_MEDIA_TYPES,
  }
}
