import type { VfsNode } from '../src/contexts/file-system'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { DEFAULT_ICON } from '../src/contexts/process/directory'
import { FileGrid } from '../src/directory/apps/my-documents/file-grid'
import { getAllIconPaths, getLargeIconPath, ICON } from '../src/lib/icons'
import { EXPLORER_TOOLBAR_ICONS } from '../src/lib/playground-assets'
import '../src/style.css'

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

function AlignmentHarness(): React.ReactElement {
  const [selectedPath, setSelectedPath] = useState<string | null>(null)
  return (
    <div style={{ width: 245, height: 300 }}>
      <FileGrid
        nodes={[
          node('short.txt', ICON.textFile.sm),
          node('a very long file name that wraps over several lines.txt', ICON.textFile.sm),
          node('medium.txt', ICON.textFile.sm),
          node('next row.txt', ICON.textFile.sm),
        ]}
        view="large"
        selectedPath={selectedPath}
        cutPath={null}
        renamePath={null}
        sort={{ key: 'name', dir: 'asc' }}
        onSelect={setSelectedPath}
        onOpen={vi.fn()}
        onSortByColumn={vi.fn()}
        onRenameCommit={vi.fn()}
        onRenameCancel={vi.fn()}
      />
    </div>
  )
}

describe('playground icon assets', () => {
  it('keeps icons and label tops aligned when a selected long filename wraps', async () => {
    const screen = await render(<AlignmentHarness />)
    const items = Array.from(screen.container.querySelectorAll<HTMLElement>('[data-fs-path]'))
    expect(items).toHaveLength(4)
    const rects = (): { iconTop: number, labelTop: number, labelBottom: number }[] => items.map((item) => {
      const icon = item.querySelector('img')
      const label = item.querySelector('[title]')
      if (!icon || !label)
        throw new Error('Icon or filename not found')
      return {
        iconTop: icon.getBoundingClientRect().top,
        labelTop: label.getBoundingClientRect().top,
        labelBottom: label.getBoundingClientRect().bottom,
      }
    })
    const assertAligned = (): void => {
      const positions = rects()
      expect(positions[0].iconTop).toBe(positions[1].iconTop)
      expect(positions[0].iconTop).toBe(positions[2].iconTop)
      expect(positions[0].labelTop).toBe(positions[1].labelTop)
      expect(positions[0].labelTop).toBe(positions[2].labelTop)
      expect(positions[1].labelBottom).toBeGreaterThan(positions[0].labelBottom)
      expect(positions[3].iconTop).toBeGreaterThanOrEqual(positions[1].labelBottom)
    }

    assertAligned()
    await userEvent.click(screen.getByTitle('a very long file name that wraps over several lines.txt'))
    assertAligned()
  })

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
        cutPath={null}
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
      cutPath: null,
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

  it('dims the item marked as cut', async () => {
    const item = node('cut.txt', ICON.textFile.sm)
    const screen = await render(
      <FileGrid
        nodes={[item]}
        view="details"
        selectedPath={null}
        cutPath={item.path}
        renamePath={null}
        sort={{ key: 'name', dir: 'asc' }}
        onSelect={vi.fn()}
        onOpen={vi.fn()}
        onSortByColumn={vi.fn()}
        onRenameCommit={vi.fn()}
        onRenameCancel={vi.fn()}
      />,
    )
    const row = screen.container.querySelector(`[data-fs-path="${item.path}"]`)
    expect(row?.getAttribute('data-cut')).toBe('true')
    expect(row?.className).toContain('opacity-50')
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
