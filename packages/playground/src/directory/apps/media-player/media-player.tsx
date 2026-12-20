import type { ReactElement } from 'react'
import type { ProcessComponentProps } from '../../../contexts/process/types'
import type { Track } from './use-media-player'
import { useWindowContext } from '@murasaki-io/react98'
import { useRef, useState } from 'react'
import { useDesktopFiles } from '../../../contexts/desktop-files/hooks'
import { getFile as getVfsFile } from '../../../contexts/file-system'
import { useProcess, useProcessActions, useProcessLaunch } from '../../../contexts/process/hooks'
import { useFullscreen } from '../../../hooks/use-fullscreen'
import { useLatestFileRequest } from '../../../hooks/use-latest-file-request'
import { useLatest } from '../../../lib/react/use-latest'
import { useSync } from '../../../lib/react/use-sync'
import { LocalMediaFileInput } from './components/local-media-file-input'
import { MediaDisplay } from './components/media-display'
import { MediaImportErrorDialog } from './components/media-import-error-dialog'
import { MediaPlayerControls } from './components/media-player-controls'
import { MediaPlayerMenuBar } from './components/media-player-menu-bar'
import { MediaPlayerStatusBar } from './components/media-player-status-bar'
import { PlaylistPanel } from './components/playlist-panel'
import { useMediaPlayerKeyboardShortcuts } from './hooks/use-media-player-keyboard-shortcuts'
import { useMediaSession } from './hooks/use-media-session'
import { useMediaPlayer } from './use-media-player'

const SEEK_STEP_SECONDS = 5

interface PendingMediaLoad {
  track: Track
  phase: 'reading' | 'importing'
}

function createPendingTrack(id: string, name: string): Track {
  const fileName = name.split('/').pop() || name
  return {
    id,
    title: fileName.replace(/\.[^.]+$/, ''),
    url: '',
  }
}

export function MediaPlayer({ windowId }: ProcessComponentProps): ReactElement | null {
  const player = useMediaPlayer()
  const { seek, togglePlay } = player
  const { title, toggleMaximize } = useProcessActions()
  const windowCtx = useWindowContext()
  const processInfo = useProcess(windowId)
  const isActiveWindow = processInfo?.isActive ?? false
  const { launchRequest, clearLaunchRequest, getFile } = useDesktopFiles()
  const processLaunch = useProcessLaunch(windowId)
  const { begin: beginFileRequest, isCurrent: isCurrentFileRequest } = useLatestFileRequest()
  const [showPlaylist, setShowPlaylist] = useState(true)
  const [stretchToFit, setStretchToFit] = useState(false)
  const [pendingMedia, setPendingMedia] = useState<PendingMediaLoad | null>(null)
  const windowRootRef = useRef<HTMLDivElement>(null)
  const videoAreaRef = useRef<HTMLDivElement>(null)
  const activeItemRef = useRef<HTMLDivElement>(null)
  const fullscreenContainerRef = useRef<HTMLDivElement>(null)
  const { isFullscreen: isMediaFullscreen, toggle: toggleMediaFullscreen } = useFullscreen(fullscreenContainerRef)
  const completedPendingMedia = pendingMedia?.phase === 'importing'
    && !player.importing
    && (player.currentTrack !== null || player.localImportError !== null)
  const visiblePendingMedia = completedPendingMedia
    ? null
    : pendingMedia
  const currentTrackId = visiblePendingMedia?.track.id ?? player.currentTrack?.id
  const hasPlayableTrack = player.currentTrack !== null
  const currentTitle = visiblePendingMedia
    ? `${visiblePendingMedia.track.title} - Loading`
    : player.currentTrack
      ? `${player.currentTrack.title} - ${player.loading
        ? 'Buffering'
        : player.isPlaying
          ? 'Playing'
          : 'Paused'}`
      : 'Media Player'

  const focusWindowRoot = (): void => {
    windowRootRef.current?.focus({ preventScroll: true })
  }

  const seekBackward = (): void => {
    seek(Math.max(0, player.currentTime - SEEK_STEP_SECONDS))
  }

  const seekForward = (): void => {
    seek(Math.min(player.duration, player.currentTime + SEEK_STEP_SECONDS))
  }

  const togglePlaylist = (): void => {
    setShowPlaylist(previousValue => !previousValue)
  }

  const toggleStretchToFit = (): void => {
    setStretchToFit(previousValue => !previousValue)
  }

  const handleToggleFullscreen = (): void => {
    void toggleMediaFullscreen()
  }

  const nudgeVolume = (delta: number): void => {
    player.setVolume(Math.max(0, Math.min(100, player.volume + delta)))
  }

  const scaleToVideo = (scale: number): void => {
    const area = videoAreaRef.current
    const root = windowRootRef.current
    const videoWidth = player.videoWidth
    const videoHeight = player.videoHeight
    if (!area || !root || videoWidth <= 0 || videoHeight <= 0)
      return
    const frame = root.closest<HTMLElement>('[data-window-frame]')
    if (!frame)
      return
    if (windowCtx.state.maximized) {
      windowCtx.actions.setMaximized(false)
      toggleMaximize(windowId)
    }
    const PICTURE_PADDING = 8
    const desiredAreaWidth = Math.round(videoWidth * scale) + PICTURE_PADDING
    const desiredAreaHeight = Math.round(videoHeight * scale) + PICTURE_PADDING
    const chromeWidth = frame.offsetWidth - area.clientWidth
    const chromeHeight = frame.offsetHeight - area.clientHeight
    const containerEl = frame.offsetParent as HTMLElement | null
    const maxWidth = containerEl
      ? containerEl.clientWidth - frame.offsetLeft
      : Number.POSITIVE_INFINITY
    const maxHeight = containerEl
      ? containerEl.clientHeight - frame.offsetTop
      : Number.POSITIVE_INFINITY
    const nextWidth = Math.max(320, Math.min(desiredAreaWidth + chromeWidth, maxWidth))
    const nextHeight = Math.max(240, Math.min(desiredAreaHeight + chromeHeight, maxHeight))
    frame.style.width = `${nextWidth}px`
    frame.style.height = `${nextHeight}px`
  }

  const playerRef = useLatest(player)

  useSync(currentTitle, windowTitle => title(windowId, windowTitle))

  useSync(isActiveWindow, (active) => {
    if (active)
      focusWindowRoot()
  })

  useMediaPlayerKeyboardShortcuts({
    enabled: isActiveWindow && hasPlayableTrack,
    onTogglePlay: togglePlay,
    onSeekBackward: seekBackward,
    onSeekForward: seekForward,
    onToggleMute: player.toggleMute,
    onVolumeUp: () => nudgeVolume(5),
    onVolumeDown: () => nudgeVolume(-5),
    onToggleFullscreen: handleToggleFullscreen,
  })

  useMediaSession({
    track: player.currentTrack,
    playing: player.isPlaying,
    currentTime: player.currentTime,
    duration: player.duration,
    playbackRate: player.playbackRate,
    play: () => {
      if (!player.isPlaying)
        player.togglePlay()
    },
    pause: () => {
      if (player.isPlaying)
        player.togglePlay()
    },
    previous: player.previous,
    next: player.next,
    seek: player.seek,
  })

  useSync(currentTrackId, () => activeItemRef.current?.scrollIntoView({ block: 'nearest' }))

  useSync(launchRequest, (request) => {
    if (!request)
      return

    const requestId = beginFileRequest()
    playerRef.current.cancelImport()
    setPendingMedia({
      track: createPendingTrack(`pending-desktop-${requestId}`, 'Loading media'),
      phase: 'reading',
    })
    playerRef.current.clearLocalImportError()
    void getFile(request.fileId)
      .then((file) => {
        if (!isCurrentFileRequest(requestId))
          return
        if (file) {
          setPendingMedia({
            track: createPendingTrack(`pending-desktop-${requestId}`, file.name),
            phase: 'importing',
          })
          playerRef.current.loadLocalFile(file, { replacePlaylist: true })
        }
        else {
          setPendingMedia(null)
          playerRef.current.reportImportError('', 'This media file could not be opened.')
        }
      })
      .catch((error: unknown) => {
        if (isCurrentFileRequest(requestId)) {
          console.error('Could not open desktop media file:', error)
          setPendingMedia(null)
          playerRef.current.reportImportError('', 'This media file could not be opened.')
        }
      })
      .finally(() => clearLaunchRequest(request))
  })

  useSync(
    processLaunch?.path
      ? `${processLaunch.nonce}:${processLaunch.path}`
      : null,
    (launchKey) => {
      const path = processLaunch?.path
      if (launchKey === null || !path)
        return

      const requestId = beginFileRequest()
      playerRef.current.cancelImport()
      setPendingMedia({
        track: createPendingTrack(`pending-explorer-${processLaunch.nonce}`, path),
        phase: 'reading',
      })
      playerRef.current.clearLocalImportError()
      void getVfsFile(path)
        .then((file) => {
          if (!isCurrentFileRequest(requestId))
            return
          if (file) {
            setPendingMedia({
              track: createPendingTrack(`pending-explorer-${processLaunch.nonce}`, file.name),
              phase: 'importing',
            })
            playerRef.current.loadLocalFile(file, { replacePlaylist: true })
          }
          else {
            setPendingMedia(null)
            playerRef.current.reportImportError(path, 'This media file could not be opened.')
          }
        })
        .catch((error: unknown) => {
          if (isCurrentFileRequest(requestId)) {
            console.error(`Could not open media file ${path}:`, error)
            setPendingMedia(null)
            playerRef.current.reportImportError(path, 'This media file could not be opened.')
          }
        })
    },
  )

  return (
    <div
      ref={windowRootRef}
      className="flex h-full flex-col outline-none"
      tabIndex={-1}
      onPointerDownCapture={focusWindowRoot}
    >
      <LocalMediaFileInput
        fileInputRef={player.fileInputRef}
        acceptedMediaTypes={player.acceptedMediaTypes}
        onAddLocalFiles={(files) => {
          beginFileRequest()
          setPendingMedia(null)
          player.addLocalFiles(files)
        }}
      />

      <MediaPlayerMenuBar
        windowId={windowId}
        onOpenFile={player.openFilePicker}
        videoScalable={player.hasVideo && player.videoWidth > 0}
        onScale={scaleToVideo}
        onToggleFullscreen={handleToggleFullscreen}
        isMediaFullscreen={isMediaFullscreen}
        stretchToFit={stretchToFit}
        onToggleStretch={toggleStretchToFit}
        playbackRate={player.playbackRate}
        onSetPlaybackRate={player.setPlaybackRate}
        hasTrack={hasPlayableTrack}
        isPlaying={player.isPlaying}
        muted={player.muted}
        onTogglePlay={togglePlay}
        onStop={player.stop}
        onPrevious={player.previous}
        onNext={player.next}
        onSeekBackward={seekBackward}
        onSeekForward={seekForward}
        onVolumeUp={() => nudgeVolume(5)}
        onVolumeDown={() => nudgeVolume(-5)}
        onToggleMute={player.toggleMute}
      />

      <div
        ref={fullscreenContainerRef}
        className={`flex flex-1 min-h-0 flex-col ${isMediaFullscreen ? 'bg-black text-(--button-text)' : 'bg-(--button-face)'}`}
        data-fullscreen={isMediaFullscreen || undefined}
      >
        <MediaDisplay
          hasVideo={player.hasVideo}
          track={player.currentTrack}
          stretchToFit={stretchToFit}
          videoAreaRef={videoAreaRef}
          mediaRefCallback={player.mediaRefCallback}
          onTogglePlay={togglePlay}
          onToggleFullscreen={handleToggleFullscreen}
        />

        <MediaPlayerControls
          player={player}
          isMediaFullscreen={isMediaFullscreen}
          showPlaylist={showPlaylist}
          stretchToFit={stretchToFit}
          onSeekBackward={seekBackward}
          onSeekForward={seekForward}
          onTogglePlaylist={togglePlaylist}
          onToggleStretch={toggleStretchToFit}
          onToggleFullscreen={handleToggleFullscreen}
        />

        <PlaylistPanel
          visible={showPlaylist && !isMediaFullscreen}
          playlist={
            visiblePendingMedia
              ? [visiblePendingMedia.track]
              : player.playlist
          }
          currentTrackId={currentTrackId}
          isPlaying={!visiblePendingMedia && player.isPlaying}
          loading={visiblePendingMedia ? true : player.loading}
          activeItemRef={activeItemRef}
          onPlayTrack={(track) => {
            if (!visiblePendingMedia)
              player.playTrack(track)
          }}
          onAdd={player.openFilePicker}
          onRemove={(track) => {
            if (visiblePendingMedia?.track.id === track.id) {
              beginFileRequest()
              playerRef.current.cancelImport()
              setPendingMedia(null)
            }
            else {
              player.removeTrack(track)
            }
          }}
          onClear={() => {
            beginFileRequest()
            setPendingMedia(null)
            player.clearPlaylist()
          }}
        />
      </div>

      {isMediaFullscreen
        ? null
        : (
            <MediaPlayerStatusBar
              currentTrackTitle={visiblePendingMedia?.track.title ?? player.currentTrack?.title}
              errorMessage={visiblePendingMedia
                ? null
                : player.errorMessage ?? (player.importing ? 'Checking media files...' : null)}
              formattedCurrentTime={visiblePendingMedia ? '00:00' : player.formattedCurrentTime}
              formattedDuration={visiblePendingMedia ? '00:00' : player.formattedDuration}
            />
          )}

      {player.localImportError
        ? (
            <MediaImportErrorDialog
              fileName={player.localImportError.fileName}
              message={player.localImportError.message}
              onClose={player.clearLocalImportError}
            />
          )
        : null}
    </div>
  )
}
