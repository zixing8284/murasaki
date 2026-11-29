import type { VfsNode } from '../src/contexts/file-system'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { DEFAULT_ICON } from '../src/contexts/process/directory'
import { FileGrid } from '../src/directory/apps/my-documents/file-grid'
import { getAllIconPaths, getLargeIconPath, ICON } from '../src/lib/icons'
import { EXPLORER_TOOLBAR_ICONS } from '../src/lib/playground-assets'

function node(name: string, icon: string): VfsNode {
  return {
    path: `Desktop/${name}`,
    parentPath: 'Desktop',
    name,
    type: 'file',
    icon,
    kind: 'File',
    size: 0,
    createdAt: 0,
    modifiedAt: 0,
  }
}

describe('playground icon assets', () => {
  it('uses the available large variant and keeps single-size and unknown paths intact', async () => {
    const nodes = [
      node('page.html', ICON.htmlFile.sm),
      node('single', ICON.calculator.sm),
      node('custom', '/custom/icon-16.png'),
    ]
    const screen = await render(
      <FileGrid
        nodes={nodes}
        view="large"
        selectedPath={null}
        renamePath={null}
        sort={{ key: 'name', dir: 'asc' }}
        onSelect={vi.fn()}
        onOpen={vi.fn()}
        onSortByColumn={vi.fn()}
        onRenameCommit={vi.fn()}
        onRenameCancel={vi.fn()}
      />,
    )
    const images = screen.container.querySelectorAll('img')
    expect(images[0]?.getAttribute('src')).toBe(ICON.htmlFile.lg)
    expect(images[1]?.getAttribute('src')).toBe(ICON.calculator.sm)
    expect(images[2]?.getAttribute('src')).toBe('/custom/icon-16.png')
    expect(getLargeIconPath(ICON.settings.sm)).toBe(ICON.settings.lg)
  })

  it('uses large variants for thumbnail fallbacks and small variants in list view', async () => {
    const props = {
      nodes: [
        node('page.html', ICON.htmlFile.sm),
      ],
      selectedPath: null,
      renamePath: null,
      sort: { key: 'name', dir: 'asc' } as const,
      onSelect: vi.fn(),
      onOpen: vi.fn(),
      onSortByColumn: vi.fn(),
      onRenameCommit: vi.fn(),
      onRenameCancel: vi.fn(),
    }
    const thumbnails = await render(<FileGrid {...props} view="thumbnails" />)
    expect(thumbnails.container.querySelector('img')?.getAttribute('src')).toBe(ICON.htmlFile.lg)
    const list = await render(<FileGrid {...props} view="list" />)
    expect(list.container.querySelector('img')?.getAttribute('src')).toBe(ICON.htmlFile.sm)
  })

  it('loads registered icons and the Explorer toolbar assets at their intended sizes', async () => {
    expect(DEFAULT_ICON).toEqual(ICON.programGroup)
    const paths = [
      ...new Set([
        ...getAllIconPaths(),
        ...Object.values(EXPLORER_TOOLBAR_ICONS),
      ]),
    ]
    await Promise.all(paths.map(async (path) => {
      const image = new Image()
      image.src = path
      await image.decode()
      const size = path.match(/-(16|32)\.png$/)?.[1]
      if (size) {
        expect([image.naturalWidth, image.naturalHeight], path).toEqual([
          Number(size),
          Number(size),
        ])
      }
      if (path.startsWith('/icons/explorer/')) {
        expect([image.naturalWidth, image.naturalHeight], path).toEqual([20, 20])
      }
    }))
  })
})
