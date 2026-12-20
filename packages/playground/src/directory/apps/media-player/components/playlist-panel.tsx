import type { ReactElement, RefObject } from 'react'
import type { Track } from '../use-media-player'
import { Button, FieldPanel } from '@murasaki-io/react98'
import { useState } from 'react'
import { formatTime } from '../format-time'
import { NowPlayingIndicator } from './now-playing-indicator'

interface PlaylistPanelProps {
  visible: boolean
  playlist: Track[]
  currentTrackId: string | undefined
  isPlaying: boolean
  loading: boolean
  activeItemRef: RefObject<HTMLDivElement | null>
  onPlayTrack: (track: Track) => void
  onAdd: () => void
  onRemove: (track: Track) => void
  onClear: () => void
}

export function PlaylistPanel({
  visible,
  playlist,
  currentTrackId,
  isPlaying,
  loading,
  activeItemRef,
  onPlayTrack,
  onAdd,
  onRemove,
  onClear,
}: PlaylistPanelProps): ReactElement {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = playlist.find(track => track.id === selectedId)
    ?? playlist.find(track => track.id === currentTrackId)
    ?? null
  return (
    <div className={`grid ${visible ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
      <div className="min-h-0 overflow-hidden" inert={!visible}>
        <div className="flex items-center gap-1 py-1">
          <Button className="min-w-0 px-2" onClick={onAdd}>Add...</Button>
          <Button
            className="min-w-0 px-2"
            disabled={!selected}
            onClick={() => {
              if (selected)
                onRemove(selected)
            }}
          >
            Remove
          </Button>
          <Button className="min-w-0 px-2" disabled={!playlist.length && !loading} onClick={onClear}>Clear</Button>
        </div>
        <FieldPanel
          variant="sunken"
          className="h-32 overflow-y-auto bg-(--window)"
          role="listbox"
          aria-label="Playlist"
          tabIndex={0}
          aria-activedescendant={selected
            ? `playlist-${selected.id}`
            : undefined}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              event.stopPropagation()
              const index = playlist.findIndex(track => track.id === selected?.id)
              const next = index < 0
                ? 0
                : Math.max(0, Math.min(playlist.length - 1, index + (event.key === 'ArrowDown'
                    ? 1
                    : -1)))
              setSelectedId(playlist[next]?.id ?? null)
            }
            else if (event.key === 'Enter' && selected) {
              event.preventDefault()
              event.stopPropagation()
              onPlayTrack(selected)
            }
            else if (event.key === 'Delete' && selected) {
              event.preventDefault()
              event.stopPropagation()
              onRemove(selected)
            }
          }}
        >
          {playlist.map((track) => {
            const isActive = currentTrackId === track.id
            const isNowPlaying = isActive && isPlaying
            const isLoading = isActive && loading

            return (
              <div
                key={track.id}
                id={`playlist-${track.id}`}
                ref={isActive ? activeItemRef : undefined}
                role="option"
                aria-selected={selected?.id === track.id}
                className={`flex items-center pl-1 pr-1 py-0.5 cursor-pointer select-none ${selected?.id === track.id
                  ? 'bg-(--hilight) text-(--hilight-text)'
                  : 'hover:bg-(--hilight) hover:text-(--hilight-text)'
                }`}
                onClick={(event) => {
                  setSelectedId(track.id)
                  event.currentTarget.parentElement?.focus({ preventScroll: true })
                }}
                onDoubleClick={() => onPlayTrack(track)}
              >
                <span className="flex w-4 shrink-0 items-center justify-center">
                  {isNowPlaying || isLoading
                    ? <NowPlayingIndicator loading={isLoading} />
                    : null}
                </span>
                <span className="min-w-0 truncate pl-0.5">
                  {track.title}
                  {track.artist
                    ? ` - ${track.artist}`
                    : ''}
                </span>
                {isLoading
                  ? (
                      <span className="ml-auto pl-2 shrink-0 animate-pulse opacity-60">
                        {isPlaying ? 'buffering…' : 'loading…'}
                      </span>
                    )
                  : track.duration != null && track.duration > 0
                    ? (
                        <span className="ml-auto pl-2 shrink-0 tabular-nums">
                          {formatTime(track.duration)}
                        </span>
                      )
                    : null}
              </div>
            )
          })}
        </FieldPanel>
      </div>
    </div>
  )
}
