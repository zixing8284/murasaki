import type { ReactNode } from 'react'
import { Window } from '@murasaki-io/react98'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { ShellInputProvider } from '../src/shell/input/shell-input'
import { Ie2Chrome } from '../src/shell/window/ie2-chrome'
import '../src/style.css'

vi.mock('../src/contexts/process/hooks', () => ({
  useProcess: () => ({
    process: {
      title: 'Internet Explorer',
      appId: 'ie',
      icon: { sm: '' },
    },
    isActive: true,
    zIndex: 1,
  }),
  useProcesses: () => ({
    processes: {
      test: { appId: 'ie' },
    },
    container: null,
  }),
  useProcessList: () => [],
  useProcessActions: () => ({
    activate: vi.fn(),
    close: vi.fn(),
    minimize: vi.fn(),
    title: vi.fn(),
    toggleMaximize: vi.fn(),
  }),
}))

vi.mock('../src/shell/window/rnd-window', () => ({
  RndWindow: ({ children }: { children: ReactNode }) => <Window active>{children}</Window>,
}))

describe('internet Explorer iframe', () => {
  it('survives a same-origin page navigating to an opaque origin and closing', async () => {
    const screen = await render(
      <ShellInputProvider rootElement={document.body}>
        <Ie2Chrome windowId="test" src="/icons/refresh-20.png" />
      </ShellInputProvider>,
    )
    const iframe = screen.container.querySelector('iframe')
    expect(iframe).not.toBeNull()
    if (!iframe)
      throw new Error('Internet Explorer iframe was not rendered')
    await expect.poll(() => iframe.contentDocument?.readyState).toBe('complete')
    await expect.poll(() => iframe.contentWindow?.history.pushState.name).toBe('patchedHistoryState')

    const loaded = new Promise<void>((resolve) => {
      iframe.addEventListener('load', () => resolve(), { once: true })
    })
    iframe.src = 'data:text/html,<title>External</title>'
    await loaded
    expect(iframe.contentDocument).toBeNull()
    await screen.unmount()
  })
})
