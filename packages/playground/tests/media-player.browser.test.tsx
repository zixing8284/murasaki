import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { MediaPlayerControls } from '../src/directory/apps/media-player/components/media-player-controls'
import { MediaPlayerStatusBar } from '../src/directory/apps/media-player/components/media-player-status-bar'
import { SeekBar } from '../src/directory/apps/media-player/components/seek-bar'
import { useMediaSession } from '../src/directory/apps/media-player/hooks/use-media-session'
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
} from '../src/directory/apps/media-player/media-player-icons'
import { useMediaPlayer } from '../src/directory/apps/media-player/use-media-player'
import '../src/style.css'

function audioFile(name: string): File {
  const samples = 8000
  const bytes = new Uint8Array(44 + samples)
  const view = new DataView(bytes.buffer)
  const write = (offset: number, text: string): void => {
    for (let i = 0; i < text.length; i++)
      bytes[offset + i] = text.charCodeAt(i)
  }
  write(0, 'RIFF')
  view.setUint32(4, bytes.length - 8, true)
  write(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, 8000, true)
  view.setUint32(28, 8000, true)
  view.setUint16(32, 1, true)
  view.setUint16(34, 8, true)
  write(36, 'data')
  view.setUint32(40, samples, true)
  bytes.fill(128, 44)
  return new File([bytes], name, { type: 'audio/wav', lastModified: 1 })
}

function PlayerHarness(): React.JSX.Element {
  const player = useMediaPlayer()
  useMediaSession({
    track: player.currentTrack,
    playing: player.isPlaying,
    currentTime: player.currentTime,
    duration: player.duration,
    playbackRate: player.playbackRate,
    play: player.togglePlay,
    pause: player.togglePlay,
    previous: player.previous,
    next: player.next,
    seek: player.seek,
  })
  return (
    <div>
      <video ref={player.mediaRefCallback} />
      <input
        aria-label="Files"
        type="file"
        multiple
        onChange={event => player.addLocalFiles(Array.from(event.target.files ?? []))}
      />
      <input
        aria-label="Replacement"
        type="file"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file)
            player.loadLocalFile(file, { replacePlaylist: true })
        }}
      />
      <div data-testid="current">{player.currentTrack?.title ?? 'None'}</div>
      <div data-testid="error">{player.localImportError?.message ?? ''}</div>
      <div data-testid="playing">{String(player.isPlaying)}</div>
      <button onClick={player.togglePlay}>Toggle</button>
      <button onClick={player.clearPlaylist}>Clear</button>
      {player.playlist.map(track => (
        <button key={track.id} onClick={() => player.removeTrack(track)}>
          Remove
          {' '}
          {track.title}
        </button>
      ))}
    </div>
  )
}

function SeekHarness({ onSeek }: { onSeek: (value: number) => void }): React.JSX.Element {
  const [progress, setProgress] = useState(25)
  return (
    <SeekBar
      progress={progress}
      duration={100}
      onSeek={(value) => {
        setProgress(value)
        onSeek(value)
      }}
    />
  )
}

function ControlsHarness(): React.JSX.Element {
  const player = useMediaPlayer()
  const [showPlaylist, setShowPlaylist] = useState(true)
  return (
    <div data-testid="controls-container" style={{ width: 720 }}>
      <MediaPlayerControls
        player={{ ...player, formattedCurrentTime: '123:45' }}
        isMediaFullscreen={false}
        showPlaylist={showPlaylist}
        stretchToFit={false}
        onSeekBackward={() => {}}
        onSeekForward={() => {}}
        onTogglePlaylist={() => setShowPlaylist(value => !value)}
        onToggleStretch={() => {}}
        onToggleFullscreen={() => {}}
      />
      {showPlaylist
        ? <button>Add...</button>
        : null}
    </div>
  )
}

function StatusBarHarness(): React.JSX.Element {
  const [longTime, setLongTime] = useState(false)
  return (
    <>
      <button onClick={() => setLongTime(value => !value)}>Change time</button>
      <div data-testid="status-frame" data-window-frame="" style={{ width: 320 }}>
        <div data-resize-handle="" />
        <MediaPlayerStatusBar
          currentTrackTitle="A video with a long title"
          errorMessage={null}
          formattedCurrentTime={longTime ? '12345678901234567890:59' : '123:45'}
          formattedDuration={longTime ? '12345678901234567890:59' : '123:45'}
        />
      </div>
    </>
  )
}

function selectFiles(input: HTMLInputElement, files: File[]): void {
  const transfer = new DataTransfer()
  files.forEach(file => transfer.items.add(file))
  input.files = transfer.files
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

describe('media player', () => {
  it('renders transport glyphs as opaque pixels in the current theme color', async () => {
    const icons = [
      PlayIcon,
      PauseIcon,
      StopIcon,
      PreviousIcon,
      NextIcon,
      RewindIcon,
      FastForwardIcon,
      ShuffleIcon,
      RepeatAllIcon,
      RepeatOneIcon,
      EjectIcon,
      VolumeHighIcon,
      VolumeLowIcon,
      VolumeMutedIcon,
      PlaylistIcon,
      StretchIcon,
      FullscreenIcon,
    ]
    const screen = await render(
      <div>
        {icons.map(Icon => <Icon key={Icon.name} />)}
      </div>,
    )
    expect(screen.container.querySelectorAll('svg')).toHaveLength(icons.length)
    for (const svg of screen.container.querySelectorAll('svg')) {
      const clone = svg.cloneNode(true) as SVGSVGElement
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
      clone.style.setProperty('--button-text', '#123456')
      const blob = new Blob([
        new XMLSerializer().serializeToString(clone),
      ], { type: 'image/svg+xml' })
      const url = URL.createObjectURL(blob)
      try {
        const image = new Image()
        image.src = url
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = 14
        canvas.height = 14
        const context = canvas.getContext('2d')
        if (!context)
          throw new Error('Canvas is unavailable')
        context.drawImage(image, 0, 0)
        const pixels = context.getImageData(0, 0, 14, 14).data
        let filled = 0
        for (let offset = 0; offset < pixels.length; offset += 4) {
          const alpha = pixels[offset + 3]
          expect([0, 255]).toContain(alpha)
          if (alpha === 255) {
            filled++
            expect(Array.from(pixels.slice(offset, offset + 3))).toEqual([18, 52, 86])
          }
        }
        expect(filled).toBeGreaterThan(0)
      }
      finally {
        URL.revokeObjectURL(url)
      }
    }
  })

  it('imports multiple files, skips duplicates, and advances when the current track is removed', async () => {
    const screen = await render(<PlayerHarness />)
    const input = screen.getByLabelText('Files')
    const first = audioFile('first.wav')
    const second = audioFile('second.wav')
    await userEvent.click(screen.getByText('Toggle'))
    selectFiles(input.element() as HTMLInputElement, [first, second])
    await expect.element(screen.getByText('Remove second')).toBeInTheDocument()
    await expect.element(screen.getByTestId('current')).toHaveTextContent('first')
    await expect.poll(() => navigator.mediaSession.metadata?.title).toBe('first')

    selectFiles(input.element() as HTMLInputElement, [first])
    await expect.element(screen.getByTestId('error')).toHaveTextContent('already in the playlist')
    expect(screen.container.querySelectorAll('button').length).toBe(4)

    await userEvent.click(screen.getByText('Remove first'))
    await expect.element(screen.getByTestId('current')).toHaveTextContent('second')
    await expect.poll(() => navigator.mediaSession.metadata?.title).toBe('second')
    await userEvent.click(screen.getByText('Clear'))
    await expect.element(screen.getByTestId('current')).toHaveTextContent('None')
    await expect.poll(() => navigator.mediaSession.metadata).toBeNull()
    expect(screen.container.querySelectorAll('button').length).toBe(2)
  })

  it('keeps existing playback when replacing it with an invalid file', async () => {
    const screen = await render(<PlayerHarness />)
    const input = screen.getByLabelText('Files')
    await userEvent.upload(input, audioFile('first.wav'))
    await expect.element(screen.getByTestId('current')).toHaveTextContent('first')
    await userEvent.upload(screen.getByLabelText('Replacement'), new File(['invalid'], 'bad.wav', { type: 'audio/wav' }))
    await expect.element(screen.getByTestId('error')).toHaveTextContent('could not be decoded')
    await expect.element(screen.getByTestId('current')).toHaveTextContent('first')
  })

  it('cancels a pending import when the playlist is cleared', async () => {
    const screen = await render(<PlayerHarness />)
    selectFiles(screen.getByLabelText('Files').element() as HTMLInputElement, [
      audioFile('pending.wav'),
    ])
    screen.getByText('Clear').element().click()
    await new Promise(resolve => setTimeout(resolve, 300))
    await expect.element(screen.getByTestId('current')).toHaveTextContent('None')
    expect(screen.container.querySelectorAll('button').length).toBe(2)
  })

  it('supports keyboard seeking without changing the window volume', async () => {
    const onSeek = vi.fn()
    const screen = await render(<SeekHarness onSeek={onSeek} />)
    await screen.getByRole('slider', { name: 'Seek' }).element().focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(onSeek).toHaveBeenLastCalledWith(30)
    await userEvent.keyboard('{End}')
    expect(onSeek).toHaveBeenLastCalledWith(100)
  })

  it('keeps status time on one line without changing the frame height at any content width', async () => {
    const screen = await render(<StatusBarHarness />)
    const frame = screen.getByTestId('status-frame').element() as HTMLElement
    const status = frame.querySelector<HTMLElement>('[data-window-status-bar]')
    if (!status || !(status.lastElementChild instanceof HTMLElement))
      throw new Error('Status time field is missing')
    const time = status.lastElementChild
    const initialHeight = frame.getBoundingClientRect().height
    expect(time.getBoundingClientRect().width).toBeGreaterThan(80)
    expect(time.scrollWidth).toBe(time.clientWidth)

    await userEvent.click(screen.getByRole('button', { name: 'Change time' }))
    for (const width of [320, 160, 40]) {
      frame.style.width = `${width}px`
      const bounds = frame.getBoundingClientRect()
      const timeBounds = time.getBoundingClientRect()
      const range = document.createRange()
      range.selectNodeContents(time)
      expect(new Set(Array.from(range.getClientRects(), rect => rect.top)).size).toBe(1)
      expect(frame.getBoundingClientRect().height).toBe(initialHeight)
      expect(timeBounds.right).toBeLessThanOrEqual(bounds.right)
      expect(timeBounds.left).toBeGreaterThanOrEqual(bounds.left)
      expect(time.scrollWidth).toBeGreaterThan(time.clientWidth)
      expect(getComputedStyle(time).textOverflow).toBe('ellipsis')
    }

    await userEvent.click(screen.getByRole('button', { name: 'Change time' }))
    frame.style.width = '320px'
    expect(time.scrollWidth).toBe(time.clientWidth)
    expect(frame.getBoundingClientRect().height).toBe(initialHeight)
  })

  it('shows all controls in up to two rows and sizes the time display to its content', async () => {
    const screen = await render(<ControlsHarness />)
    const container = screen.getByTestId('controls-container').element() as HTMLElement
    const buttons = [
      'Play',
      'Stop',
      'Open File',
      'Previous',
      'Rewind',
      'Fast Forward',
      'Next',
      'Shuffle',
      'Repeat All',
      'Repeat One',
      'Mute',
      'Playlist',
      'Stretch to Fit',
      'Full Screen',
    ]
    for (const width of [720, 632, 588, 552, 392, 312, 720]) {
      container.style.width = `${width}px`
      for (const name of buttons)
        await expect.element(screen.getByRole('button', { name, exact: true })).toBeVisible()
      await expect.element(screen.getByRole('slider', { name: 'Volume' })).toBeVisible()

      const play = screen.getByRole('button', { name: 'Play', exact: true }).element().getBoundingClientRect()
      const playlist = screen.getByRole('button', { name: 'Playlist', exact: true }).element().getBoundingClientRect()
      const rows = buttons.map(name => Math.round(screen.getByRole('button', { name, exact: true }).element().getBoundingClientRect().top))
      expect(new Set(rows).size).toBeLessThanOrEqual(2)
      if (width === 312)
        expect(playlist.top).toBeGreaterThan(play.bottom)
      if (width === 720)
        expect(Math.abs(playlist.top - play.top)).toBeLessThan(2)
      const bounds = container.getBoundingClientRect()
      for (const name of buttons) {
        const rect = screen.getByRole('button', { name, exact: true }).element().getBoundingClientRect()
        expect(rect.left).toBeGreaterThanOrEqual(bounds.left)
        expect(rect.right).toBeLessThanOrEqual(bounds.right)
      }

      const time = screen.getByText('123:45').element()
      const range = document.createRange()
      range.selectNodeContents(time)
      expect(time.getBoundingClientRect().width - range.getBoundingClientRect().width).toBeLessThanOrEqual(9)
    }

    container.style.width = '312px'
    await userEvent.click(screen.getByRole('button', { name: 'Playlist', exact: true }))
    await expect.element(screen.getByText('Add...')).not.toBeInTheDocument()
  })
})
