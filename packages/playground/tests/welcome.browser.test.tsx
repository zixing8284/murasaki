import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { Welcome } from '../src/directory/apps/welcome/welcome'
import { PLAYGROUND_STORAGE_KEYS } from '../src/lib/persistence/schema'
import { setShowWelcomeOnStartup, shouldShowWelcomeOnStartup } from '../src/lib/welcome-preferences'
import { BaseWindow } from '../src/shell/window/base-window'
import '../src/style.css'

const processActions = vi.hoisted(() => ({
  open: vi.fn(),
  close: vi.fn(),
  activate: vi.fn(),
  minimize: vi.fn(),
  toggleMaximize: vi.fn(),
}))

vi.mock('../src/contexts/process/hooks', () => ({
  useProcess: () => ({
    process: {
      title: 'Welcome to Murasaki',
      appId: 'welcome',
      icon: { sm: '/icons/murasaki-16.png' },
      minimized: false,
    },
    isActive: true,
    zIndex: 1,
  }),
  useProcessActions: () => processActions,
  useProcesses: () => ({
    processes: {
      test: { appId: 'welcome' },
    },
    container: document.body,
  }),
}))

vi.mock('../src/hooks/use-is-mobile', () => ({
  useIsMobile: () => false,
}))

function renderWelcome(size: { width: number, height: number } = { width: 508, height: 388 }) {
  return render(
    <BaseWindow windowId="test" disableResize defaultSize={size}>
      <Welcome windowId="test" />
    </BaseWindow>,
  )
}

function clearPreference(): void {
  window.localStorage.removeItem(PLAYGROUND_STORAGE_KEYS.welcomeShowOnStartup)
  setShowWelcomeOnStartup(false)
}

function commandBarButton(name: string): HTMLElement {
  const status = document.querySelector<HTMLElement>('[data-window-status-bar]')
  const commandBar = status?.previousElementSibling
  if (!(commandBar instanceof HTMLElement))
    throw new TypeError('Welcome command bar not found')
  const button = Array.from(commandBar.querySelectorAll<HTMLElement>('button'))
    .find(candidate => (candidate.textContent ?? '').trim() === name)
  if (!button)
    throw new TypeError(`Command-bar button "${name}" not found`)
  return button
}

describe('welcome screen', () => {
  it('shows five topic choices and the initial action list', async () => {
    clearPreference()
    const screen = await renderWelcome()
    const root = document.body

    expect(screen.container.querySelector('h1')).toBeNull()
    for (const label of [
      'Get Started',
      'Make It Yours',
      'Try the Programs',
      'About Murasaki',
      'Acknowledgments',
    ])
      await expect.element(screen.getByRole('button', { name: label })).toBeVisible()

    const listBox = root.querySelector<HTMLElement>('[role="listbox"]')!
    expect(listBox.getAttribute('aria-label')).toBe('Get Started items')
    const rows = Array.from(listBox.querySelectorAll<HTMLElement>('[role="option"]'))
    expect(rows.map(row => row.getAttribute('data-value'))).toEqual([
      'desktop-tour',
      'component-docs',
      'write-a-note',
      'internet',
    ])
    expect(rows[0]?.getAttribute('aria-selected')).toBe('true')
  })

  it('shows the selected topic with its matching action list', async () => {
    clearPreference()
    const screen = await renderWelcome()

    await userEvent.click(screen.getByRole('button', { name: 'Make It Yours' }))

    const listBox = document.querySelector<HTMLElement>('[role="listbox"]')!
    expect(listBox.getAttribute('aria-label')).toBe('Make It Yours items')
    const values = Array.from(listBox.querySelectorAll<HTMLElement>('[role="option"]'))
      .map(row => row.getAttribute('data-value'))
    expect(values).toContain('desktop-themes')
    expect(values).toContain('display-properties')
    await expect.element(screen.getByRole('button', { name: 'Make It Yours' })).toHaveAttribute('aria-pressed', 'true')
    await expect.element(screen.getByRole('button', { name: 'Get Started' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('uses one visual topic selector instead of a duplicate dropdown', async () => {
    clearPreference()
    const screen = await renderWelcome()

    expect(screen.container.querySelector('[role="combobox"]')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Acknowledgments' }))

    await expect.element(screen.getByRole('button', { name: 'Acknowledgments' })).toHaveAttribute('aria-pressed', 'true')
    const listBox = document.querySelector<HTMLElement>('[role="listbox"]')!
    expect(listBox.getAttribute('aria-label')).toBe('Acknowledgments items')
    expect(listBox.querySelectorAll('[role="option"]').length).toBe(6)
  })

  it('opens the app for the selected item when Run is pressed', async () => {
    clearPreference()
    processActions.open.mockClear()
    const screen = await renderWelcome()

    await userEvent.click(screen.getByRole('option', { name: /Read the component docs/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Run' }))

    expect(processActions.open).toHaveBeenCalledWith('docs')
  })

  it('opens the app when a row is activated by double click', async () => {
    clearPreference()
    processActions.open.mockClear()
    const screen = await renderWelcome()

    await userEvent.dblClick(screen.getByRole('option', { name: /Write a note/ }).element())

    expect(processActions.open).toHaveBeenCalledWith('notepad')
  })

  it('shows About Murasaki in the content pane without a dialog', async () => {
    clearPreference()
    const screen = await renderWelcome()

    await userEvent.click(screen.getByRole('button', { name: 'About Murasaki' }))

    await expect.element(screen.getByRole('heading', { name: 'Murasaki' })).toBeVisible()
    await expect.element(screen.getByText('Windows 98 style React component library')).toBeVisible()
    await expect.element(screen.getByText('life is hard. 做这个项目本身让我很开心。')).toBeVisible()
    await expect.element(screen.getByRole('link', { name: '@murasaki-io/react98 on npm' })).toBeVisible()
    expect(screen.container.querySelector('[role="listbox"]')).toBeNull()
  })

  it('reports the selected item in the status strip', async () => {
    clearPreference()
    const screen = await renderWelcome()
    const status = () => document.querySelector<HTMLElement>('[data-window-status-bar]')!.textContent ?? ''

    expect(status()).toContain('Browse the sample files')
    await userEvent.click(screen.getByRole('option', { name: /Browse the web/ }))
    await expect.poll(status).toContain('Try opening a page')
  })

  it('shows acknowledgment descriptions beside their items, not in the status strip', async () => {
    clearPreference()
    const screen = await renderWelcome()

    await userEvent.click(screen.getByRole('button', { name: 'Acknowledgments' }))

    for (const detail of [
      'CSS styles — jdan.github.io/98.css',
      'Theme variable definitions — github.com/tpenguinltg/winclassic',
      'Component design reference — github.com/react95-io/React95',
      'Code organization and design — github.com/DustinBrett/daedalOS',
      'Window chrome reference — win99.dev',
      'Theme resources — github.com/nielssp/classic-stylesheets',
    ])
      await expect.element(screen.getByText(detail)).toBeVisible()

    const status = document.querySelector<HTMLElement>('[data-window-status-bar]')!
    expect(status.textContent).toBe('')
    await userEvent.click(screen.getByRole('option', { name: /React95/ }))
    expect(status.textContent).toBe('')
  })

  it('persists the startup checkbox and reflects it across re-renders', async () => {
    clearPreference()
    const first = await renderWelcome()
    const checkbox = first.getByRole('checkbox', { name: 'Show at startup' })

    await expect.element(checkbox).not.toBeChecked()
    await userEvent.click(first.getByText('Show at startup'))

    await expect.poll(shouldShowWelcomeOnStartup).toBe(true)
    expect(window.localStorage.getItem(PLAYGROUND_STORAGE_KEYS.welcomeShowOnStartup)).toBe('true')

    await first.unmount()
    const second = await renderWelcome()
    await expect.element(second.getByRole('checkbox', { name: 'Show at startup' })).toBeChecked()
    clearPreference()
  })

  it.each([
    { width: 508, height: 388 },
    { width: 508, height: 240 },
  ])('keeps the startup checkbox and status strip stationary across topics at $width x $height', async (size) => {
    clearPreference()
    const screen = await renderWelcome(size)
    const label = screen.getByText('Show at startup').element()
    const status = document.querySelector<HTMLElement>('[data-window-status-bar]')!
    const bounds = (element: HTMLElement) => {
      const { x, y, width, height } = element.getBoundingClientRect()
      return { x, y, width, height }
    }
    const initialLabel = bounds(label)
    const initialStatus = bounds(status)

    for (const topic of [
      'Make It Yours',
      'Try the Programs',
      'About Murasaki',
      'Acknowledgments',
      'Get Started',
    ]) {
      await userEvent.click(screen.getByRole('button', { name: topic }))
      expect(bounds(label)).toEqual(initialLabel)
      expect(bounds(status)).toEqual(initialStatus)
      if (topic === 'About Murasaki')
        await expect.element(screen.getByRole('button', { name: 'Run' })).not.toBeInTheDocument()
      else
        await expect.element(screen.getByRole('button', { name: 'Run' })).toBeVisible()
    }
  })

  it('closes from the standard window chrome', async () => {
    clearPreference()
    processActions.close.mockClear()
    const screen = await renderWelcome()

    await userEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(processActions.close).toHaveBeenCalledWith('test')
    expect(screen.container).not.toBeNull()
  })

  it('pins the command bar and status strip at the smallest desktop resolution', async () => {
    clearPreference()
    await renderWelcome({ width: 508, height: 240 })
    const root = document.querySelector<HTMLElement>('[data-window-frame]')!
    const rootRect = root.getBoundingClientRect()

    const run = commandBarButton('Run')
    const runRect = run.getBoundingClientRect()
    expect(runRect.top).toBeGreaterThanOrEqual(rootRect.top - 0.5)
    expect(runRect.bottom).toBeLessThanOrEqual(rootRect.bottom + 0.5)
    expect(runRect.left).toBeGreaterThanOrEqual(rootRect.left - 0.5)
    expect(runRect.right).toBeLessThanOrEqual(rootRect.right + 0.5)

    const status = root.querySelector<HTMLElement>('[data-window-status-bar]')!
    expect(status.getBoundingClientRect().bottom).toBeLessThanOrEqual(rootRect.bottom + 0.5)
    expect(status.getBoundingClientRect().top).toBeGreaterThan(runRect.bottom - 1)
  })

  it('scrolls the topic column so every topic stays reachable when the window is short', async () => {
    clearPreference()
    const screen = await renderWelcome({ width: 508, height: 240 })
    const first = screen.getByRole('button', { name: 'Get Started' }).element()
    const column = first.parentElement!

    expect(column.scrollHeight).toBeGreaterThan(column.clientHeight)
    expect(getComputedStyle(column).overflowY).toBe('auto')

    column.scrollTop = column.scrollHeight
    await expect.poll(() => column.scrollTop).toBeGreaterThan(0)
    const last = screen.getByRole('button', { name: 'Acknowledgments' }).element()
    const columnRect = column.getBoundingClientRect()
    const lastRect = last.getBoundingClientRect()
    expect(lastRect.bottom).toBeLessThanOrEqual(columnRect.bottom + 0.5)
  })

  it('paints the selected topic and list rows from theme variables', async () => {
    clearPreference()
    await renderWelcome()
    const selectedRow = document.querySelector<HTMLElement>('[role="option"][aria-selected="true"]')!
    const style = getComputedStyle(selectedRow)

    expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(style.backgroundColor).not.toBe('rgb(255, 255, 255)')
  })
})
