import { Checkbox, Slider } from '@murasaki-io/react98'
import { useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { useClickAway } from '../../../hooks/use-click-away'
import { assetPath } from '../../../lib/asset-path'
import { VOLUME_ICON, VOLUME_MUTED_ICON } from '../../../lib/playground-assets'
import { useEventListener } from '../../../lib/react/use-event-listener'
import { useMountEffect } from '../../../lib/react/use-mount-effect'
import { getGlobalAudio } from './global-audio'

const VOLUME_ICON_SRC = assetPath(VOLUME_ICON)
const VOLUME_MUTED_ICON_SRC = assetPath(VOLUME_MUTED_ICON)

function subscribeToAudio(onChange: () => void): () => void {
  return getGlobalAudio().subscribe(() => onChange())
}

function readVolume(): number {
  return getGlobalAudio().getVolume()
}

function readMuted(): boolean {
  return getGlobalAudio().getMuted()
}

export function VolumeIcon(): React.ReactElement {
  const audio = getGlobalAudio()
  const [isOpen, setIsOpen] = useState(false)
  const volume = useSyncExternalStore(subscribeToAudio, readVolume)
  const muted = useSyncExternalStore(subscribeToAudio, readMuted)
  const [position, setPosition] = useState<{ bottom: number, right: number } | null>(null)
  const anchorRef = useRef<HTMLSpanElement>(null)

  useMountEffect(() => audio.init())

  const handleVolumeChange = (v: number): void => {
    audio.setVolume(v)
  }

  const handleMutedChange = (m: boolean): void => {
    audio.setMuted(m)
  }

  const popupRef = useClickAway<HTMLDivElement>(() => {
    setIsOpen(false)
  })

  const updatePosition = (): void => {
    const anchor = anchorRef.current
    if (!anchor)
      return
    const rect = anchor.getBoundingClientRect()
    setPosition({
      bottom: window.innerHeight - rect.top + 4,
      right: window.innerWidth - rect.right,
    })
  }

  const toggleOpen = (): void => {
    if (!isOpen) {
      updatePosition()
    }
    setIsOpen(prev => !prev)
  }

  const handleIconClick = (e: React.MouseEvent): void => {
    e.stopPropagation()
    toggleOpen()
  }

  useEventListener(isOpen
    ? window
    : null, 'resize', updatePosition)

  const iconSrc = muted || volume === 0
    ? VOLUME_MUTED_ICON_SRC
    : VOLUME_ICON_SRC
  const iconAlt = muted
    ? 'Volume muted'
    : `Volume: ${volume}%`
  const iconTitle = muted
    ? 'Volume: Muted'
    : `Volume: ${volume}%`

  return (
    <>
      <span
        ref={anchorRef}
        role="button"
        tabIndex={0}
        className="mx-px cursor-pointer"
        title={iconTitle}
        onClick={handleIconClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            toggleOpen()
          }
        }}
      >
        <img src={iconSrc} alt={iconAlt} />
      </span>

      {isOpen && position && createPortal(
        <div
          ref={popupRef}
          className="fixed z-9999 w-18 flex flex-col bg-(--button-face) shadow-(--shadow-raised)"
          style={{ bottom: position.bottom, right: position.right }}
        >
          <div className="text-center px-1 pt-1 pb-0.5 leading-tight">
            Volume
          </div>

          <div className="flex justify-center flex-1 py-2">
            <Slider
              className="h-22.5"
              vertical
              boxIndicator
              min={0}
              max={100}
              step={1}
              value={volume}
              disabled={muted}
              onValueChange={handleVolumeChange}
            />
          </div>

          <div className="flex items-center px-2 pb-2 gap-1.5">
            <Checkbox
              checked={muted}
              onCheckedChange={handleMutedChange}
            >
              Mute
            </Checkbox>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
