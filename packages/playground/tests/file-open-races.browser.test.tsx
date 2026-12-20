import { Window } from '@murasaki-io/react98'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { ImageViewer } from '../src/directory/apps/image-viewer/image-viewer'
import { MediaPlayer } from '../src/directory/apps/media-player/media-player'
import { Notepad } from '../src/directory/apps/notepad'
import { PdfViewer } from '../src/directory/apps/pdf-viewer/pdf-viewer'
import '../src/style.css'

const state = vi.hoisted(() => ({
  launch: { path: '/first.wav', nonce: 1 } as { path: string, nonce: number } | null,
  getFile: vi.fn<(path: string) => Promise<File | null>>(),
  getDesktopFile: vi.fn<(id: string) => Promise<File | null>>(),
  title: vi.fn<(windowId: string, title: string) => void>(),
  desktopLaunch: null as { fileId: string, nonce: number } | null,
  clearLaunch: vi.fn(),
}))

vi.mock('../src/contexts/process/hooks', () => ({
  useProcess: () => ({ isActive: true }),
  useProcessActions: () => ({
    title: state.title,
    toggleMaximize: vi.fn(),
    close: vi.fn(),
  }),
  useProcessLaunch: () => state.launch,
}))

vi.mock('../src/contexts/desktop-files/hooks', () => ({
  useDesktopFiles: () => ({
    launchRequest: state.desktopLaunch,
    clearLaunchRequest: state.clearLaunch,
    getFile: state.getDesktopFile,
  }),
}))

vi.mock('../src/contexts/file-system', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/contexts/file-system')>()
  return {
    ...actual,
    getFile: state.getFile,
    listChildren: async () => [],
    useFileSystem: () => ({
      saveTextFile: vi.fn(),
    }),
  }
})

function deferred<T>(): { promise: Promise<T>, resolve: (value: T) => void } {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((settle) => {
    resolve = settle
  })
  return { promise, resolve }
}

function audioFile(name: string): File {
  const bytes = new Uint8Array(8044)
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
  view.setUint32(40, 8000, true)
  bytes.fill(128, 44)
  return new File([bytes], name, { type: 'audio/wav' })
}

function selectFile(input: HTMLInputElement, file: File): void {
  const transfer = new DataTransfer()
  transfer.items.add(file)
  input.files = transfer.files
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

function Harness({ app }: { app: 'media' | 'image' | 'pdf' | 'text' }): React.JSX.Element {
  const [version, setVersion] = useState(0)
  return (
    <Window active>
      <button onClick={() => {
        state.launch = { path: '/second.wav', nonce: (state.launch?.nonce ?? 0) + 1 }
        setVersion(value => value + 1)
      }}
      >
        Launch second
      </button>
      <span hidden>{version}</span>
      {app === 'media' && <MediaPlayer windowId="test" />}
      {app === 'image' && <ImageViewer windowId="test" />}
      {app === 'pdf' && <PdfViewer windowId="test" />}
      {app === 'text' && <Notepad windowId="test" />}
    </Window>
  )
}

beforeEach(() => {
  state.launch = { path: '/first.wav', nonce: 1 }
  state.desktopLaunch = null
  state.getFile.mockReset()
  state.getDesktopFile.mockReset()
  state.title.mockReset()
  state.clearLaunch.mockReset()
})

describe('file opening races', () => {
  it('shows an Explorer media file and loading title while its contents are still being read', async () => {
    const pending = deferred<File | null>()
    state.getFile.mockReturnValue(pending.promise)
    const screen = await render(<Harness app="media" />)
    await expect.poll(() => state.getFile.mock.calls.length).toBe(1)

    await expect.element(screen.getByRole('option')).toHaveTextContent('first')
    await expect.poll(() => state.title.mock.calls.at(-1)?.[1]).toBe('first - Loading')

    pending.resolve(audioFile('first.wav'))
    await expect.poll(() => state.title.mock.calls.at(-1)?.[1]).not.toBe('first - Loading')

    const video = screen.container.querySelector('video')
    if (!video)
      throw new Error('Media element is missing')
    video.dispatchEvent(new Event('play'))
    await expect.poll(() => state.title.mock.calls.at(-1)?.[1]).toBe('first - Playing')
    video.dispatchEvent(new Event('waiting'))
    await expect.poll(() => state.title.mock.calls.at(-1)?.[1]).toBe('first - Buffering')
    await expect.element(screen.getByRole('option')).toHaveTextContent('buffering…')
  })

  it('keeps a local media selection when an earlier Explorer read completes', async () => {
    const pending = deferred<File | null>()
    state.getFile.mockReturnValue(pending.promise)
    const screen = await render(<Harness app="media" />)
    await expect.poll(() => state.getFile.mock.calls.length).toBe(1)
    selectFile(screen.getByLabelText('Add media file').element() as HTMLInputElement, audioFile('local.wav'))
    await expect.poll(() => screen.container.textContent).toContain('local')
    pending.resolve(audioFile('first.wav'))
    await new Promise(resolve => setTimeout(resolve, 100))
    expect(screen.container.textContent).not.toContain('first')
    expect(screen.container.textContent).toContain('local')
  })

  it('keeps the most recently launched media file when reads finish out of order', async () => {
    const first = deferred<File | null>()
    const second = deferred<File | null>()
    state.getFile.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
    const screen = await render(<Harness app="media" />)
    await expect.poll(() => state.getFile.mock.calls.length).toBe(1)
    await userEvent.click(screen.getByText('Launch second'))
    await expect.poll(() => state.getFile.mock.calls.length).toBe(2)
    second.resolve(audioFile('second.wav'))
    await expect.poll(() => screen.container.textContent).toContain('second')
    first.resolve(audioFile('first.wav'))
    await new Promise(resolve => setTimeout(resolve, 100))
    expect(screen.container.textContent).not.toContain('first')
  })

  it('keeps a local media selection when an earlier desktop file read completes', async () => {
    const pending = deferred<File | null>()
    state.launch = null
    state.desktopLaunch = { fileId: 'old', nonce: 1 }
    state.getDesktopFile.mockReturnValue(pending.promise)
    const screen = await render(<Harness app="media" />)
    await expect.poll(() => state.getDesktopFile.mock.calls.length).toBe(1)
    selectFile(screen.getByLabelText('Add media file').element() as HTMLInputElement, audioFile('local.wav'))
    await expect.poll(() => screen.container.textContent).toContain('local')
    pending.resolve(audioFile('old.wav'))
    await expect.poll(() => state.clearLaunch.mock.calls.length).toBe(1)
    expect(screen.container.textContent).not.toContain('old')
    expect(screen.container.textContent).toContain('local')
  })

  it.each([
    ['image', 'Open image', 'image/png'],
    ['pdf', 'Open PDF', 'application/pdf'],
  ] as const)('does not replace a local %s with a late Explorer read', async (app, label, type) => {
    const pending = deferred<File | null>()
    state.getFile.mockReturnValue(pending.promise)
    const screen = await render(<Harness app={app} />)
    await expect.poll(() => state.getFile.mock.calls.length).toBe(1)
    selectFile(screen.getByLabelText(label).element() as HTMLInputElement, new File(['local'], `local.${app}`, { type }))
    pending.resolve(new File(['old'], `old.${app}`, { type }))
    await new Promise(resolve => setTimeout(resolve, 100))
    expect(screen.container.textContent).not.toContain('first.wav')
    if (app === 'pdf') {
      await expect.element(screen.getByLabelText('local.pdf')).toBeInTheDocument()
    }
    else {
      const src = screen.container.querySelector('img')?.getAttribute('src')
      expect(src).toMatch(/^blob:/)
      expect(await (await fetch(src!)).text()).toBe('local')
    }
  })

  it('does not overwrite a newer Notepad edit with an earlier file read', async () => {
    const pending = deferred<File | null>()
    state.getFile.mockReturnValue(pending.promise)
    const screen = await render(<Harness app="text" />)
    await expect.poll(() => state.getFile.mock.calls.length).toBe(1)
    await userEvent.fill(screen.getByLabelText('Notepad text area'), 'new text')
    pending.resolve(new File(['old text'], 'old.txt', { type: 'text/plain' }))
    await new Promise(resolve => setTimeout(resolve, 100))
    await expect.element(screen.getByLabelText('Notepad text area')).toHaveValue('new text')
  })

  it('does not overwrite a newer Notepad edit with a pending local read', async () => {
    state.launch = null
    const pending = deferred<string>()
    const file = new File(['old text'], 'old.txt', { type: 'text/plain' })
    vi.spyOn(file, 'text').mockReturnValue(pending.promise)
    const screen = await render(<Harness app="text" />)
    selectFile(screen.container.querySelector('input[type="file"]')!, file)
    await userEvent.fill(screen.getByLabelText('Notepad text area'), 'new text')
    pending.resolve('old text')
    await new Promise(resolve => setTimeout(resolve, 100))
    await expect.element(screen.getByLabelText('Notepad text area')).toHaveValue('new text')
  })
})
