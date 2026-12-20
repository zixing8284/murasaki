import type { RefObject } from 'react'
import type { LocalImportError } from './media-import'
import type { MediaState, Track } from './media-manager'
import { useRef, useState } from 'react'
import { useLatest } from '../../../lib/react/use-latest'
import { useMountEffect } from '../../../lib/react/use-mount-effect'
import { formatTime } from './format-time'
import { describeImportScan, nextLocalTrackId, readAudioMetadata, scanLocalFiles } from './media-import'
import { MediaManager } from './media-manager'

export type { Track } from './media-manager'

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

const ACCEPTED_MEDIA_TYPES = 'audio/*,video/*'

interface PlayerState {
  playlist: Track[]
  currentIndex: number
  shuffle: boolean
  repeat: 'off' | 'one' | 'all'
  playOrderIndices: number[]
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
  const modelRef = useLatest(model)

  useMountEffect(() => {
    const manager = acquireManager()
    const objectUrls = objectUrlsRef.current
    const importSequence = localImportSeqRef
    managerRef.current = manager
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
      for (const url of objectUrls) {
        URL.revokeObjectURL(url)
      }
      objectUrls.clear()
    }
  })

  const mediaRefCallback = (el: HTMLVideoElement | null): void => {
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
  }

  const playOrder = model.playOrderIndices.map(idx => model.playlist[idx])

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

  const handleTrackEnded = (): void => {
    const manager = managerRef.current
    if (!manager)
      return
    if (model.repeat === 'one') {
      manager.seek(0)
      manager.play()
      return
    }
    const nextTrack = getAdjacentTrack(1, false)
    if (!nextTrack)
      return
    setModel((prev) => {
      const index = prev.playlist.findIndex(t => t.id === nextTrack.id)
      return index !== -1
        ? { ...prev, currentIndex: index }
        : prev
    })
    manager.loadAndPlay(nextTrack)
  }
  const trackEndedRef = useLatest(handleTrackEnded)

  useMountEffect(() => {
    const manager = managerRef.current
    if (manager)
      manager.onTrackEnded = () => trackEndedRef.current()
  })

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

    const existingKeys = new Set<string>(options?.replacePlaylist
      ? []
      : modelRef.current.playlist.flatMap(track => track.fileKey ?? []))

    void scanLocalFiles(files, existingKeys, () => requestId !== localImportSeqRef.current).then((scan) => {
      if (!scan)
        return

      const importError = describeImportScan(scan)
      if (importError)
        setLocalImportError(importError)
      setImporting(false)
      const { accepted } = scan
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
          id: nextLocalTrackId(),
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
          const metadata = await readAudioMetadata(item.file)
          const track = tracks[index]
          if (!metadata || !objectUrlsRef.current.has(track.url))
            continue
          const artwork = metadata.artwork
            ? URL.createObjectURL(metadata.artwork)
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
              title: metadata.title || track.title,
              artist: metadata.artist,
              album: metadata.album,
              artwork,
            }
            return { ...prev, playlist }
          })
        }
      })()
    })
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

    playlist: model.playlist,
    currentIndex: model.currentIndex,
    shuffle: model.shuffle,
    repeat: model.repeat,

    mediaRefCallback,
    fileInputRef,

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

    getMediaElement: (): HTMLMediaElement | null => managerRef.current?.getMediaElement() ?? null,

    acceptedMediaTypes: ACCEPTED_MEDIA_TYPES,
  }
}
