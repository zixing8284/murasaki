import type { ReactElement, RefObject } from 'react'
import type { Track } from '../media-manager'
import { assetPath } from '../../../../lib/asset-path'
import { MEDIA_PLAYER_EMPTY_BACKGROUND } from '../../../../lib/playground-assets'
import { useDebouncedCall } from '../../../../lib/react/use-debounced-call'

const EMPTY_STATE_ICON_SRC = assetPath(MEDIA_PLAYER_EMPTY_BACKGROUND)
const EMPTY_CAPTIONS_TRACK_SRC = 'data:text/vtt;charset=utf-8,WEBVTT%0A%0A'

const SINGLE_CLICK_DELAY_MS = 200

interface MediaDisplayProps {
  hasVideo: boolean
  track: Track | null
  stretchToFit: boolean
  videoAreaRef: RefObject<HTMLDivElement | null>
  mediaRefCallback: (element: HTMLVideoElement | null) => void
  onTogglePlay: () => void
  onToggleFullscreen: () => void
}

export function MediaDisplay({
  hasVideo,
  track,
  stretchToFit,
  videoAreaRef,
  mediaRefCallback,
  onTogglePlay,
  onToggleFullscreen,
}: MediaDisplayProps): ReactElement {
  const singleClick = useDebouncedCall(SINGLE_CLICK_DELAY_MS)

  const handleClick = (): void => {
    singleClick.call(onTogglePlay)
  }

  const handleDoubleClick = (): void => {
    singleClick.cancel()
    onToggleFullscreen()
  }

  return (
    <div
      ref={videoAreaRef}
      role="button"
      tabIndex={0}
      aria-label="Play or pause"
      className="relative flex-1 min-h-20 bg-black shadow-(--shadow-sunken) flex items-center justify-center min-w-0 overflow-hidden"
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          singleClick.cancel()
          onTogglePlay()
        }
      }}
    >
      <video
        ref={mediaRefCallback}
        aria-label="Media player video"
        className={`max-w-full max-h-full p-1 ${stretchToFit ? 'size-full object-fill' : 'object-contain'}${hasVideo ? '' : ' hidden'}`}
        crossOrigin="anonymous"
        playsInline
      >
        <track
          default
          kind="captions"
          label="Empty captions"
          src={EMPTY_CAPTIONS_TRACK_SRC}
          srcLang="en"
        />
      </video>
      {hasVideo
        ? null
        : track && (track.artist || track.album || track.artwork)
          ? (
              <div className="flex min-w-0 max-w-full items-center gap-3 p-3 text-white">
                {track.artwork
                  ? <img src={track.artwork} alt="" className="size-20 shrink-0 object-contain" />
                  : null}
                <div className="min-w-0">
                  <div className="truncate">{track.title}</div>
                  {track.artist
                    ? <div className="truncate">{track.artist}</div>
                    : null}
                  {track.album
                    ? <div className="truncate">{track.album}</div>
                    : null}
                </div>
              </div>
            )
          : (
              <img
                src={EMPTY_STATE_ICON_SRC}
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none pixelated w-40 max-w-[72%] h-auto"
              />
            )}
    </div>
  )
}
