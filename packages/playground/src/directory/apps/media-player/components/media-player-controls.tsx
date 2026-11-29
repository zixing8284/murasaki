import type { ReactElement, ReactNode } from 'react'
import type { UseMediaPlayerResult } from '../use-media-player'
import {
  Divider,
  Slider,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@murasaki-io/react98'
import {
  EjectIcon,
  FastForwardIcon,
  FullscreenIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PlaylistIcon,
  PreviousIcon,
  RepeatAllIcon,
  RepeatOneIcon,
  RewindIcon,
  ShuffleIcon,
  StopIcon,
  StretchIcon,
  VolumeHighIcon,
  VolumeLowIcon,
  VolumeMutedIcon,
} from '../media-player-icons'
import { AudioVisualizer } from './audio-visualizer'
import { SeekBar } from './seek-bar'
import { TransportButton } from './transport-button'

type MediaPlayerControlsPlayer = Pick<UseMediaPlayerResult, | 'currentTrack'
  | 'duration'
  | 'formattedCurrentTime'
  | 'getMediaElement'
  | 'hasVideo'
  | 'isPlaying'
  | 'muted'
  | 'next'
  | 'openFilePicker'
  | 'previous'
  | 'progress'
  | 'repeat'
  | 'seekByPercentage'
  | 'setRepeat'
  | 'setVolume'
  | 'shuffle'
  | 'stop'
  | 'toggleMute'
  | 'togglePlay'
  | 'toggleShuffle'
  | 'volume'>

interface MediaPlayerControlsProps {
  player: MediaPlayerControlsPlayer
  isMediaFullscreen: boolean
  showPlaylist: boolean
  stretchToFit: boolean
  onSeekBackward: () => void
  onSeekForward: () => void
  onTogglePlaylist: () => void
  onToggleStretch: () => void
  onToggleFullscreen: () => void
}

// Thin wrapper over the compound Tooltip for the many identical transport hints.
function ControlTooltip({ label, children }: { label: string, children: ReactNode }): ReactElement {
  return (
    <Tooltip>
      <TooltipTrigger>{children}</TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  )
}

export function MediaPlayerControls({
  player,
  isMediaFullscreen,
  showPlaylist,
  stretchToFit,
  onSeekBackward,
  onSeekForward,
  onTogglePlaylist,
  onToggleStretch,
  onToggleFullscreen,
}: MediaPlayerControlsProps): ReactElement {
  const surfaceClassName = isMediaFullscreen ? 'bg-(--button-face)' : ''
  const hasCurrentTrack = player.currentTrack !== null
  return (
    <>
      <div className={`flex items-start ${surfaceClassName}`}>
        <SeekBar
          progress={player.progress}
          duration={player.duration}
          onSeek={player.seekByPercentage}
        />
      </div>

      <Divider />

      <div className={`flex flex-wrap items-center gap-x-1.5 gap-y-1 px-1 py-1 ${surfaceClassName}`}>
        <div className="flex shrink-0 items-center gap-1.5">
          <div className="flex shrink-0 items-center gap-0">
            <ControlTooltip label={player.isPlaying ? 'Pause' : 'Play'}>
              <TransportButton onClick={player.togglePlay} disabled={!hasCurrentTrack} aria-label={player.isPlaying ? 'Pause' : 'Play'}>
                {player.isPlaying
                  ? <PauseIcon />
                  : <PlayIcon />}
              </TransportButton>
            </ControlTooltip>

            <ControlTooltip label="Stop">
              <TransportButton onClick={player.stop} disabled={!hasCurrentTrack} aria-label="Stop">
                <StopIcon />
              </TransportButton>
            </ControlTooltip>

            <ControlTooltip label="Open File">
              <TransportButton onClick={player.openFilePicker} aria-label="Open File">
                <EjectIcon />
              </TransportButton>
            </ControlTooltip>

            <div className="w-2" />

            <ControlTooltip label="Previous">
              <TransportButton onClick={player.previous} disabled={!hasCurrentTrack} aria-label="Previous">
                <PreviousIcon />
              </TransportButton>
            </ControlTooltip>

            <ControlTooltip label="Rewind">
              <TransportButton onClick={onSeekBackward} disabled={!hasCurrentTrack} aria-label="Rewind">
                <RewindIcon />
              </TransportButton>
            </ControlTooltip>

            <ControlTooltip label="Fast Forward">
              <TransportButton onClick={onSeekForward} disabled={!hasCurrentTrack} aria-label="Fast Forward">
                <FastForwardIcon />
              </TransportButton>
            </ControlTooltip>

            <ControlTooltip label="Next">
              <TransportButton onClick={player.next} disabled={!hasCurrentTrack} aria-label="Next">
                <NextIcon />
              </TransportButton>
            </ControlTooltip>
          </div>

          <div className="flex shrink-0 items-center gap-0">
            <ControlTooltip label="Shuffle">
              <TransportButton onClick={player.toggleShuffle} active={player.shuffle} aria-label="Shuffle">
                <ShuffleIcon />
              </TransportButton>
            </ControlTooltip>

            <ControlTooltip label="Repeat All">
              <TransportButton
                onClick={() => player.setRepeat(player.repeat === 'all'
                  ? 'off'
                  : 'all')}
                active={player.repeat === 'all'}
                aria-label="Repeat All"
              >
                <RepeatAllIcon />
              </TransportButton>
            </ControlTooltip>

            <ControlTooltip label="Repeat One">
              <TransportButton
                onClick={() => player.setRepeat(player.repeat === 'one'
                  ? 'off'
                  : 'one')}
                active={player.repeat === 'one'}
                aria-label="Repeat One"
              >
                <RepeatOneIcon />
              </TransportButton>
            </ControlTooltip>
          </div>
        </div>

        <div className="flex min-w-0 grow basis-80 items-center gap-x-1.5">
          <div className="flex shrink-0 items-center gap-2 px-1">
            <ControlTooltip label={player.muted ? 'Unmute' : 'Mute'}>
              <TransportButton onClick={player.toggleMute} aria-label={player.muted ? 'Unmute' : 'Mute'}>
                {player.muted
                  ? <VolumeMutedIcon />
                  : player.volume > 50
                    ? <VolumeHighIcon />
                    : <VolumeLowIcon />}
              </TransportButton>
            </ControlTooltip>

            <Slider
              className="w-20"
              disabled={player.muted}
              min={0}
              max={100}
              boxIndicator
              value={player.muted ? 0 : player.volume}
              onValueChange={player.setVolume}
              aria-label="Volume"
            />
          </div>

          <div className="h-6 w-25 min-w-4 shrink self-center overflow-hidden bg-(--button-face) p-px shadow-(--shadow-sunken)">
            <AudioVisualizer
              getMediaElement={player.getMediaElement}
              isPlaying={player.isPlaying}
              isAudio={!player.hasVideo}
            />
          </div>

          <div className="flex shrink-0 items-center self-stretch whitespace-nowrap bg-(--window) px-1 tabular-nums shadow-(--shadow-border-field)">
            {player.formattedCurrentTime}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-0">
            <ControlTooltip label="Playlist">
              <TransportButton onClick={onTogglePlaylist} active={showPlaylist && !isMediaFullscreen} disabled={isMediaFullscreen} aria-label="Playlist">
                <PlaylistIcon />
              </TransportButton>
            </ControlTooltip>

            <ControlTooltip label={stretchToFit ? 'Fit to Window' : 'Stretch to Fit'}>
              <TransportButton onClick={onToggleStretch} active={stretchToFit} aria-label={stretchToFit ? 'Fit to Window' : 'Stretch to Fit'}>
                <StretchIcon />
              </TransportButton>
            </ControlTooltip>

            <ControlTooltip label={isMediaFullscreen ? 'Exit Full Screen' : 'Full Screen'}>
              <TransportButton onClick={onToggleFullscreen} active={isMediaFullscreen} aria-label={isMediaFullscreen ? 'Exit Full Screen' : 'Full Screen'}>
                <FullscreenIcon />
              </TransportButton>
            </ControlTooltip>
          </div>
        </div>
      </div>
    </>
  )
}
