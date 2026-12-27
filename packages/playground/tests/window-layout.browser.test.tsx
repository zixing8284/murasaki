import { ScrollArea, WindowStatusBar, WindowStatusBarField } from '@murasaki-io/react98'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { EntertainmentCenter } from '../src/directory/apps/entertainment/entertainment-center'
import { Welcome } from '../src/directory/apps/welcome/welcome'
import { ShellInputProvider } from '../src/shell/input/shell-input'
import { BaseWindow } from '../src/shell/window/base-window'
import { RndWindow } from '../src/shell/window/rnd-window'
import '../src/style.css'

vi.mock('../src/contexts/process/hooks', () => ({
  useProcess: () => ({
    process: {
      title: 'Test',
      appId: 'welcome',
      icon: { sm: '/icons/murasaki-16.png' },
    },
    isActive: true,
    zIndex: 1,
  }),
  useProcessActions: () => ({
    activate: vi.fn(),
    close: vi.fn(),
    minimize: vi.fn(),
    toggleMaximize: vi.fn(),
    open: vi.fn(),
  }),
  useProcesses: () => ({
    processes: {
      test: { appId: 'welcome' },
    },
    container: null,
  }),
}))

vi.mock('../src/hooks/use-is-mobile', () => ({
  useIsMobile: () => false,
}))

function frame(): HTMLElement {
  const element = document.querySelector<HTMLElement>('[data-window-frame]')
  if (!element)
    throw new Error('Window frame not found')
  return element
}

describe('window layout', () => {
  it('fits the Welcome screen in a fixed frame with the status strip flush to the bottom', async () => {
    await render(
      <BaseWindow windowId="test" disableResize defaultSize={{ width: 508, height: 388 }}>
        <Welcome windowId="test" />
      </BaseWindow>,
    )
    const root = frame()
    const listBox = root.querySelector<HTMLElement>('[role="listbox"]')!
    expect(listBox).not.toBeNull()

    const rootRect = root.getBoundingClientRect()
    const status = root.querySelector<HTMLElement>('[data-window-status-bar]')!
    const statusRect = status.getBoundingClientRect()
    expect(statusRect.bottom).toBeLessThanOrEqual(rootRect.bottom + 0.5)
    expect(statusRect.left).toBeGreaterThanOrEqual(rootRect.left)
    expect(statusRect.right).toBeLessThanOrEqual(rootRect.right + 0.5)
    expect(root.querySelector('[data-resize-handle]')).toBeNull()
    expect(root.querySelector('[role="menubar"]')).toBeNull()
  })

  it('keeps the Welcome list rows inside their sunken box', async () => {
    await render(
      <BaseWindow windowId="test" disableResize defaultSize={{ width: 508, height: 388 }}>
        <Welcome windowId="test" />
      </BaseWindow>,
    )
    const root = frame()
    const listBox = root.querySelector<HTMLElement>('[role="listbox"]')!
    const sunken = listBox.parentElement!.parentElement!
    const listRect = listBox.getBoundingClientRect()
    const sunkenRect = sunken.getBoundingClientRect()

    expect(listRect.left).toBeGreaterThan(sunkenRect.left)
    expect(listRect.right).toBeLessThanOrEqual(sunkenRect.right)
    expect(listRect.top).toBeGreaterThanOrEqual(sunkenRect.top)
    expect(listRect.bottom).toBeLessThanOrEqual(sunkenRect.bottom)

    const rows = Array.from(listBox.querySelectorAll<HTMLElement>('[role="option"]'))
    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) {
      const rowRect = row.getBoundingClientRect()
      expect(rowRect.left).toBeGreaterThanOrEqual(sunkenRect.left)
      expect(rowRect.right).toBeLessThanOrEqual(sunkenRect.right)
    }
  })

  it('shows the list scrollbar inside the sunken box when the Welcome list overflows', async () => {
    const screen = await render(
      <BaseWindow windowId="test" disableResize defaultSize={{ width: 508, height: 200 }}>
        <Welcome windowId="test" />
      </BaseWindow>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Try the Programs' }))
    const root = frame()
    const listBox = root.querySelector<HTMLElement>('[role="listbox"]')!
    const sunken = listBox.parentElement!.parentElement!

    await expect.poll(() => sunken.querySelector<HTMLElement>('[data-murasaki-vbar]')).not.toBeNull()
    const bar = sunken.querySelector<HTMLElement>('[data-murasaki-vbar]')!
    await expect.poll(() => getComputedStyle(bar).display).toBe('block')

    const sunkenRect = sunken.getBoundingClientRect()
    const barRect = bar.getBoundingClientRect()
    expect(barRect.right).toBeLessThanOrEqual(sunkenRect.right + 0.5)
    expect(barRect.left).toBeGreaterThanOrEqual(sunkenRect.left)
    expect(barRect.top).toBeGreaterThanOrEqual(sunkenRect.top)
    expect(barRect.bottom).toBeLessThanOrEqual(sunkenRect.bottom + 0.5)

    await screen.rerender(
      <BaseWindow windowId="test" disableResize defaultSize={{ width: 508, height: 388 }}>
        <Welcome windowId="test" />
      </BaseWindow>,
    )
  })

  it('reserves the resize corner without hiding scrollbar buttons, and releases it on maximize', async () => {
    const screen = await render(
      <BaseWindow windowId="test" defaultSize={{ width: 320, height: 240 }}>
        <ScrollArea className="size-full p-0">
          <div className="h-150 w-150" />
        </ScrollArea>
      </BaseWindow>,
    )
    const root = frame()
    await expect.poll(() => root.querySelector('[data-murasaki-vbar]')).not.toBeNull()
    await expect.poll(() => root.querySelector('[data-murasaki-hbar]')).not.toBeNull()
    const grip = root.querySelector<HTMLElement>('[data-resize-handle]')!
    const space = root.querySelector<HTMLElement>('[data-window-grip-space]')!
    const vertical = root.querySelector<HTMLElement>('[data-murasaki-vbar]')!
    const horizontal = root.querySelector<HTMLElement>('[data-murasaki-hbar]')!
    const gripRect = grip.getBoundingClientRect()
    expect(space.getBoundingClientRect().height).toBe(14)
    expect(vertical.getBoundingClientRect().bottom).toBeLessThanOrEqual(gripRect.top)
    expect(horizontal.getBoundingClientRect().bottom).toBeLessThanOrEqual(gripRect.top)
    expect(document.elementFromPoint(gripRect.left + 8, gripRect.top + 8)).toBe(grip)
    await screen.getByRole('button', { name: 'Maximize' }).click()
    expect(root.querySelector('[data-resize-handle]')).toBeNull()
    expect(space.getBoundingClientRect().height).toBe(0)
  })

  it('uses the existing status bar and keeps its text clear of the grip', async () => {
    await render(
      <BaseWindow windowId="test" defaultSize={{ width: 320, height: 240 }}>
        <div className="flex h-full flex-col">
          <div className="flex-1" />
          <WindowStatusBar>
            <WindowStatusBarField><span>Ready</span></WindowStatusBarField>
          </WindowStatusBar>
        </div>
      </BaseWindow>,
    )
    const root = frame()
    const space = root.querySelector<HTMLElement>('[data-window-grip-space]')!
    const field = root.querySelector<HTMLElement>('[data-window-status-bar] > div')!
    const grip = root.querySelector<HTMLElement>('[data-resize-handle]')!
    expect(space.getBoundingClientRect().height).toBe(0)
    expect(getComputedStyle(field).paddingRight).toBe('16px')
    const gripRect = grip.getBoundingClientRect()
    expect(document.elementFromPoint(gripRect.left + 8, gripRect.top + 8)).toBe(grip)
  })

  it('uses the Game Center status bar for the resize grip', async () => {
    const screen = await render(
      <BaseWindow windowId="test" defaultSize={{ width: 320, height: 240 }}>
        <EntertainmentCenter />
      </BaseWindow>,
    )
    const root = frame()
    const space = root.querySelector<HTMLElement>('[data-window-grip-space]')!
    const field = root.querySelector<HTMLElement>('[data-window-status-bar] > div')!
    const grip = root.querySelector<HTMLElement>('[data-resize-handle]')!
    expect(field.textContent).toBe('4 games')
    expect(space.getBoundingClientRect().height).toBe(0)
    expect(field.getBoundingClientRect().bottom).toBeGreaterThan(grip.getBoundingClientRect().top)
    expect(getComputedStyle(field).paddingRight).toBe('16px')

    await screen.getByText('Minesweeper', { exact: true }).click()
    expect(field.textContent).toBe('Minesweeper — double-click to play')

    await screen.getByRole('button', { name: 'Maximize' }).click()
    expect(root.querySelector('[data-resize-handle]')).toBeNull()
    expect(space.getBoundingClientRect().height).toBe(0)
  })

  it('does not reserve space for fixed windows and preserves auto-sized content', async () => {
    const fixed = await render(
      <BaseWindow windowId="test" disableResize defaultSize={{ width: 320, height: 240 }}>
        <div>Fixed content</div>
      </BaseWindow>,
    )
    expect(frame().querySelector('[data-window-grip-space]')!.getBoundingClientRect().height).toBe(0)
    await fixed.unmount()

    await render(
      <BaseWindow windowId="test" autoSize contentSize={{ width: 200, height: 150 }}>
        <div>Auto-sized content</div>
      </BaseWindow>,
    )
    const content = frame().querySelector<HTMLElement>('[data-window-grip-space]')!.previousElementSibling!
    await expect.poll(() => content.getBoundingClientRect().height).toBe(150)
    expect(content.getBoundingClientRect().width).toBe(200)
  })

  it('resizes a window by dragging the exposed grip', async () => {
    await render(
      <ShellInputProvider rootElement={document.body}>
        <RndWindow windowId="test" autoSize contentSize={{ width: 200, height: 150 }}>
          <div className="size-full bg-(--window)" />
        </RndWindow>
      </ShellInputProvider>,
    )
    const root = frame()
    await expect.poll(() => root.offsetWidth).toBe(208)
    const grip = root.querySelector<HTMLElement>('[data-resize-handle]')!
    const rect = grip.getBoundingClientRect()
    const width = root.offsetWidth
    const height = root.offsetHeight
    const x = rect.left + 8
    const y = rect.top + 8
    grip.dispatchEvent(new MouseEvent('mousedown', {
      bubbles: true,
      button: 0,
      clientX: x,
      clientY: y,
    }))
    document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: x + 20, clientY: y + 20 }))
    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, clientX: x + 20, clientY: y + 20 }))
    expect(root.offsetWidth).toBe(width + 20)
    expect(root.offsetHeight).toBe(height + 20)
  })
})
