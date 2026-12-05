import type { VfsNode } from '../src/contexts/file-system'
import { LayerProvider } from '@murasaki-io/react98'
import { useRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { DesktopLayoutProvider } from '../src/contexts/desktop-layout'
import { ProcessProvider } from '../src/contexts/process/provider'
import { TaskbarSettingsProvider } from '../src/contexts/taskbar-settings/provider'
import { FileGrid } from '../src/directory/apps/my-documents/file-grid'
import { DesktopIcon } from '../src/shell/desktop/desktop-icon'
import { ShellInputProvider } from '../src/shell/input/shell-input'
import { StartMenu } from '../src/shell/start-menu/start-menu'
import '../src/style.css'

const file: VfsNode = {
  path: 'Documents/file.txt',
  parentPath: 'Documents',
  name: 'file.txt',
  type: 'file',
  icon: '/icons/text-file-16.png',
  kind: 'File',
  size: 0,
  createdAt: 0,
  modifiedAt: 0,
}

function ShellSelectionHarness({ view = 'large' }: { view?: 'large' | 'details' }): React.ReactElement {
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [selectedIcons, setSelectedIcons] = useState<string[]>([])
  const [menuOpen, setMenuOpen] = useState(false)
  const [fileWindowActive, setFileWindowActive] = useState(true)
  const screenRef = useRef<HTMLDivElement>(null)
  const anchorRef = useRef<HTMLButtonElement>(null)

  return (
    <ProcessProvider>
      <TaskbarSettingsProvider>
        <DesktopLayoutProvider>
          <LayerProvider>
            <ShellInputProvider rootElement={document.body}>
              <div
                ref={screenRef}
                className="relative h-150 w-200"
                style={{
                  '--hilight': '#123456',
                  '--hilight-text': '#ffffff',
                  '--button-face': '#cccccc',
                  '--button-text': '#000000',
                } as React.CSSProperties}
              >
                <div className="group/selection absolute top-0 left-0 w-18">
                  {['desktop', 'other'].map((id, index) => (
                    <DesktopIcon
                      key={id}
                      id={id}
                      icon={<span>desktop icon</span>}
                      label={index === 0
                        ? 'Desktop item'
                        : 'Other item'}
                      col={1}
                      row={index + 1}
                      selected={selectedIcons.includes(id)}
                      selectedIds={selectedIcons}
                      positions={{
                        desktop: { col: 1, row: 1 },
                        other: { col: 1, row: 2 },
                      }}
                      dragOffset={null}
                      onSelect={(nextId, additive) => setSelectedIcons(current => additive
                        ? [...current, nextId]
                        : [nextId])}
                      onDragPreviewChange={vi.fn()}
                      onOpen={vi.fn()}
                      isCellOccupied={() => false}
                    />
                  ))}
                </div>
                <div className="absolute top-0 left-32 h-80 w-100">
                  <FileGrid
                    nodes={[file]}
                    view={view}
                    active={fileWindowActive}
                    selectedPath={selectedFile}
                    cutPath={null}
                    renamePath={null}
                    sort={{ key: 'name', dir: 'asc' }}
                    onSelect={setSelectedFile}
                    onOpen={vi.fn()}
                    onSortByColumn={vi.fn()}
                    onRenameCommit={vi.fn()}
                    onRenameCancel={vi.fn()}
                  />
                </div>
                <button type="button" className="absolute right-0 bottom-0" onClick={() => setFileWindowActive(active => !active)}>Toggle file window</button>
                <button ref={anchorRef} type="button" className="absolute bottom-0" onClick={() => setMenuOpen(open => !open)}>Start</button>
                {menuOpen && <StartMenu anchorRef={anchorRef} screenRef={screenRef} onClose={() => setMenuOpen(false)} />}
              </div>
            </ShellInputProvider>
          </LayerProvider>
        </DesktopLayoutProvider>
      </TaskbarSettingsProvider>
    </ProcessProvider>
  )
}

it('renders a selected file inactive when its window is deactivated without moving DOM focus', async () => {
  const screen = await render(<ShellSelectionHarness />)
  const label = screen.getByTitle('file.txt').element()
  await userEvent.click(label)
  const item = screen.container.querySelector('[data-fs-path]')
  expect(document.activeElement).toBe(item)
  screen.getByRole('button', { name: 'Toggle file window' }).element().click()
  await expect.poll(() => getComputedStyle(label).backgroundColor).toBe('rgb(204, 204, 204)')
  expect(document.activeElement).toBe(item)
  expect(getComputedStyle(label).outlineStyle).not.toBe('dotted')
  expect(item?.getAttribute('data-selected')).toBe('true')
})

describe('shell selection and transient menus', () => {
  for (const view of ['large', 'details'] as const) {
    it(`retains independent selections and moves the focus appearance in ${view} view`, async () => {
      const screen = await render(<ShellSelectionHarness view={view} />)
      const fileItem = screen.container.querySelector<HTMLElement>('[data-fs-path]')
      const desktop = screen.getByRole('button', { name: 'Desktop item' }).element()
      if (!fileItem)
        throw new Error('File item not found')
      const fileLabel = view === 'large'
        ? screen.getByTitle('file.txt').element()
        : screen.getByText('file.txt').element()
      const desktopLabel = screen.getByTitle('Desktop item').element()

      await userEvent.click(fileLabel)
      expect(fileItem.getAttribute('data-selected')).toBe('true')
      expect(getComputedStyle(fileLabel).backgroundColor).toBe('rgb(18, 52, 86)')
      await userEvent.click(desktopLabel)
      expect(fileItem.getAttribute('data-selected')).toBe('true')
      expect(document.activeElement).toBe(desktop)
      expect(getComputedStyle(fileLabel).backgroundColor).toBe('rgb(204, 204, 204)')
      expect(getComputedStyle(desktopLabel).backgroundColor).toBe('rgb(18, 52, 86)')
      await userEvent.click(fileLabel)
      expect(getComputedStyle(fileLabel).backgroundColor).toBe('rgb(18, 52, 86)')
      expect(getComputedStyle(desktopLabel).backgroundColor).toBe('rgb(204, 204, 204)')
    })
  }

  it('highlights a multi-selection as one scope but outlines only the focused item', async () => {
    const screen = await render(<ShellSelectionHarness />)
    const first = screen.getByTitle('Desktop item').element()
    const second = screen.getByTitle('Other item').element()
    await userEvent.click(first)
    await userEvent.keyboard('{Meta>}')
    await userEvent.click(second)
    await userEvent.keyboard('{/Meta}')
    expect(getComputedStyle(first).backgroundColor).toBe('rgb(18, 52, 86)')
    expect(getComputedStyle(second).backgroundColor).toBe('rgb(18, 52, 86)')
    expect(getComputedStyle(first).outlineStyle).not.toBe('dotted')
    expect(getComputedStyle(second).outlineStyle).toBe('dotted')
  })

  it('dismisses the Start menu and delivers the outside gesture to the desktop icon', async () => {
    const screen = await render(<ShellSelectionHarness />)
    await userEvent.click(screen.getByRole('button', { name: 'Start' }))
    await expect.element(screen.getByText('Windows Update')).toBeVisible()
    await userEvent.click(screen.getByTitle('Desktop item'))
    await expect.element(screen.getByText('Windows Update')).not.toBeInTheDocument()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Desktop item' }).element())
    expect(getComputedStyle(screen.getByTitle('Desktop item').element()).backgroundColor).toBe('rgb(18, 52, 86)')
    await userEvent.click(screen.getByRole('button', { name: 'Start' }))
    await userEvent.click(screen.getByRole('button', { name: 'Start' }))
    await expect.element(screen.getByText('Windows Update')).not.toBeInTheDocument()
  })

  it('treats portalled Start submenus as part of the menu', async () => {
    const screen = await render(<ShellSelectionHarness />)
    await userEvent.click(screen.getByRole('button', { name: 'Start' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Programs' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Accessories' }))
    await expect.element(screen.getByText('Windows Update')).toBeVisible()
    await expect.element(screen.getByRole('menuitem', { name: 'Accessories' })).toHaveAttribute('aria-expanded', 'true')
  })
})
