import { Window } from '@murasaki-io/react98'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { FileSystemProvider } from '../src/contexts/file-system'
import { createFile, getNode, recycleNode, seedIfEmpty } from '../src/contexts/file-system/db'
import { DEFAULT_PATH, RECYCLE_BIN_PATH } from '../src/contexts/file-system/seed'
import { formatSize } from '../src/directory/apps/my-documents/filesystem'
import { MyDocuments } from '../src/directory/apps/my-documents/my-documents'
import { ICON } from '../src/lib/icons'
import { openPlaygroundDatabase } from '../src/lib/persistence/database'
import { PLAYGROUND_INDEXED_DB } from '../src/lib/persistence/schema'
import '../src/style.css'

const state = vi.hoisted(() => ({ launchPath: '' }))
vi.mock('../src/contexts/process/hooks', () => ({
  useProcess: () => ({ isActive: true }),
  useProcessActions: () => ({
    open: vi.fn(),
    title: vi.fn(),
  }),
  useProcessLaunch: () => state.launchPath
    ? { nonce: 1, path: state.launchPath }
    : null,
}))

const cleanupPaths: string[] = []

afterEach(async () => {
  state.launchPath = ''
  if (!cleanupPaths.length)
    return
  const database = await openPlaygroundDatabase()
  await new Promise<void>((resolve, reject) => {
    const tx = database.transaction([PLAYGROUND_INDEXED_DB.stores.fileSystemNodes, PLAYGROUND_INDEXED_DB.stores.fileSystemBlobs], 'readwrite')
    for (const path of cleanupPaths) {
      tx.objectStore(PLAYGROUND_INDEXED_DB.stores.fileSystemNodes).delete(path)
      tx.objectStore(PLAYGROUND_INDEXED_DB.stores.fileSystemBlobs).delete(path)
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Failed to clean up Explorer test data'))
    tx.onabort = () => reject(tx.error ?? new Error('Explorer test cleanup was aborted'))
  })
  database.close()
  cleanupPaths.length = 0
})

async function createTestFile(): Promise<{ path: string, name: string }> {
  await seedIfEmpty()
  const node = await createFile(DEFAULT_PATH, {
    name: `Explorer test ${crypto.randomUUID()}.txt`,
    kind: 'Text Document',
    icon: ICON.textFile.sm,
    textContent: 'test',
  })
  cleanupPaths.push(node.path)
  return node
}

function explorer(): React.ReactElement {
  return (
    <FileSystemProvider>
      <Window active>
        <div className="h-100 w-125">
          <MyDocuments windowId="test" />
        </div>
      </Window>
    </FileSystemProvider>
  )
}

describe('my Documents Explorer', () => {
  it('displays large file sizes with one decimal place', () => {
    expect(formatSize(26.3 * 1024 * 1024)).toBe('26.3MB')
  })

  it('starts with the reference toolbar and copies the selected item', async () => {
    const file = await createTestFile()
    const screen = await render(explorer())
    await expect.poll(() => screen.container.querySelector(`[data-fs-path="${file.path}"]`)).not.toBeNull()
    expect(screen.container.textContent).not.toContain('Close folder list')
    await expect.element(screen.getByRole('button', { name: 'Copy' })).toBeDisabled()
    const icon = screen.container.querySelector<HTMLElement>(`[data-fs-path="${file.path}"] img`)
    if (!icon)
      throw new Error('File icon not found')
    icon.dispatchEvent(new MouseEvent('contextmenu', {
      bubbles: true,
      clientX: 100,
      clientY: 100,
      button: 2,
    }))
    await expect.poll(() => screen.container.querySelector(`[data-fs-path="${file.path}"]`)?.getAttribute('data-selected')).toBe('true')
    icon.click()
    await userEvent.click(screen.getByRole('button', { name: 'Copy' }))
    await userEvent.click(screen.getByRole('button', { name: 'Paste' }))
    const copiedPath = `${DEFAULT_PATH}/Copy of ${file.name}`
    cleanupPaths.push(copiedPath)
    await expect.poll(() => getNode(copiedPath)).toMatchObject({ textContent: 'test' })
    await expect.poll(() => screen.container.querySelector(`[data-fs-path="${copiedPath}"]`)).not.toBeNull()

    const pane = icon.closest<HTMLElement>('div[tabindex="0"]')
    if (!pane)
      throw new Error('Folder pane not found')
    pane.dispatchEvent(new MouseEvent('contextmenu', {
      bubbles: true,
      clientX: 100,
      clientY: 100,
      button: 2,
    }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Paste' }))
    const secondCopyPath = copiedPath.replace(/\.txt$/, ' (2).txt')
    cleanupPaths.push(secondCopyPath)
    await expect.poll(() => getNode(secondCopyPath)).toMatchObject({ textContent: 'test' })
  })

  it('retains the file selection across toolbar focus and clears it on a blank pane click', async () => {
    const file = await createTestFile()
    const screen = await render(explorer())
    await expect.poll(() => screen.container.querySelector(`[data-fs-path="${file.path}"]`)).not.toBeNull()
    const item = screen.container.querySelector<HTMLElement>(`[data-fs-path="${file.path}"]`)
    const label = item?.querySelector<HTMLElement>('[title]')
    const pane = item?.closest<HTMLElement>('div[tabindex="0"]')
    if (!item || !label || !pane)
      throw new Error('File item or folder pane not found')
    await userEvent.click(label)
    const activeColor = getComputedStyle(label).backgroundColor
    await userEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(item.getAttribute('data-selected')).toBe('true')
    expect(getComputedStyle(label).backgroundColor).not.toBe(activeColor)
    pane.click()
    await expect.poll(() => item.getAttribute('data-selected')).toBeNull()
  })

  it('opens the Recycle Bin directly and restores an item from its context menu', async () => {
    const file = await createTestFile()
    const recycled = await recycleNode(file.path)
    if (!recycled)
      throw new Error('Could not recycle test file')
    cleanupPaths.push(recycled.path)
    state.launchPath = RECYCLE_BIN_PATH
    const screen = await render(explorer())
    await expect.poll(() => screen.container.querySelector(`[data-fs-path="${recycled.path}"]`)).not.toBeNull()
    expect(screen.container.querySelector('[aria-label="Paste"]')).toBeNull()
    const icon = screen.container.querySelector<HTMLElement>(`[data-fs-path="${recycled.path}"] img`)
    if (!icon)
      throw new Error('Recycled file icon not found')
    icon.dispatchEvent(new MouseEvent('contextmenu', {
      bubbles: true,
      clientX: 100,
      clientY: 100,
      button: 2,
    }))
    await expect.element(screen.getByText('Restore')).toBeVisible()
    await userEvent.click(screen.getByText('Restore'))
    await expect.poll(() => getNode(file.path)).toMatchObject({ textContent: 'test' })
  })

  it('shares the clipboard between Explorer windows', async () => {
    const file = await createTestFile()
    const screen = await render(
      <FileSystemProvider>
        <Window active>
          <div data-testid="first-explorer" className="h-100 w-125">
            <MyDocuments windowId="first" />
          </div>
        </Window>
        <Window active>
          <div data-testid="second-explorer" className="h-100 w-125">
            <MyDocuments windowId="second" />
          </div>
        </Window>
      </FileSystemProvider>,
    )
    const first = screen.container.querySelector('[data-testid="first-explorer"]')
    const second = screen.container.querySelector('[data-testid="second-explorer"]')
    if (!first || !second)
      throw new Error('Explorer windows not found')
    await expect.poll(() => first.querySelector(`[data-fs-path="${file.path}"] img`)).not.toBeNull()
    const icon = first.querySelector<HTMLElement>(`[data-fs-path="${file.path}"] img`)
    const copy = first.querySelector<HTMLButtonElement>('[aria-label="Copy"]')
    const paste = second.querySelector<HTMLButtonElement>('[aria-label="Paste"]')
    if (!icon || !copy || !paste)
      throw new Error('Explorer controls not found')
    icon.click()
    await expect.poll(() => copy.disabled).toBe(false)
    copy.click()
    await expect.poll(() => paste.disabled).toBe(false)
    paste.click()
    const copiedPath = `${DEFAULT_PATH}/Copy of ${file.name}`
    cleanupPaths.push(copiedPath)
    await expect.poll(() => getNode(copiedPath)).toMatchObject({ textContent: 'test' })
  })
})
