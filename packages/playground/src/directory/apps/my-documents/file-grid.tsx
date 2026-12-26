import type { CSSProperties, ReactElement } from 'react'
import type { VfsNode } from '../../../contexts/file-system'
import type { DesktopIconAssets } from '../../../lib/desktop-themes'
import type { SortKey, SortState } from './sort'
import { useRef, useState } from 'react'
import { IconTile } from '../../../components/icon-tile'
import { RECYCLE_BIN_PATH, useVfsImageSrc } from '../../../contexts/file-system'
import { useDesktopIconAssets } from '../../../hooks/use-desktop-icons'
import { assetPath } from '../../../lib/asset-path'
import { resolveThemedVfsIcon } from '../../../lib/desktop-themes'
import { getLargeIconPath } from '../../../lib/icons'
import { useMountEffect } from '../../../lib/react/use-mount-effect'
import { formatModified, formatSize } from './filesystem'

export type FileGridView = 'large' | 'small' | 'list' | 'details' | 'thumbnails'

function RenameInput({ initial, onCommit, onCancel }: {
  initial: string
  onCommit: (value: string) => void
  onCancel: () => void
}): ReactElement {
  const [value, setValue] = useState(initial)
  const ref = useRef<HTMLInputElement>(null)
  const doneRef = useRef(false)

  useMountEffect(() => {
    const input = ref.current
    if (!input)
      return
    input.focus()
    const dot = initial.lastIndexOf('.')
    input.setSelectionRange(0, dot > 0
      ? dot
      : initial.length)
  })

  const commit = (next: string): void => {
    if (doneRef.current)
      return
    doneRef.current = true
    onCommit(next)
  }
  const cancel = (): void => {
    if (doneRef.current)
      return
    doneRef.current = true
    onCancel()
  }

  return (
    <input
      ref={ref}
      value={value}
      aria-label="Rename"
      className="pointer-events-auto min-w-0 border border-(--window-frame) bg-(--window) px-0.5 text-(--window-text) outline-none"
      onChange={event => setValue(event.target.value)}
      onClick={event => event.stopPropagation()}
      onDoubleClick={event => event.stopPropagation()}
      onKeyDown={(event) => {
        event.stopPropagation()
        if (event.key === 'Enter') {
          event.preventDefault()
          commit(value)
        }
        else if (event.key === 'Escape') {
          event.preventDefault()
          cancel()
        }
      }}
      onBlur={() => commit(value)}
    />
  )
}

function resolveNodeIconSrc(
  node: VfsNode,
  size: 'sm' | 'lg',
  desktopIconAssets: DesktopIconAssets,
  binHasItems: boolean,
): string {
  const baseIcon = size === 'lg'
    ? getLargeIconPath(node.icon)
    : node.icon
  return resolveThemedVfsIcon(node.path, baseIcon, size, desktopIconAssets, binHasItems)
}

function Thumbnail({ node, iconSrc }: { node: VfsNode, iconSrc: string }): ReactElement {
  const imageNode = node.mimeType?.startsWith('image/')
    ? node
    : null
  const src = useVfsImageSrc(imageNode)
  if (node.type === 'file' && src) {
    return (
      <span className="pointer-events-auto flex size-11 items-center justify-center">
        <img src={src} alt="" draggable={false} className="max-h-11 max-w-11 object-contain shadow-(--shadow-border-field)" />
      </span>
    )
  }
  return (
    <img src={assetPath(iconSrc)} alt="" draggable={false} className="pointer-events-auto size-8 shrink-0 pixelated" />
  )
}

interface ItemProps {
  node: VfsNode
  iconSrcSm: string
  iconSrcLg: string
  selected: boolean
  cut: boolean
  renaming: boolean
  onSelect: () => void
  onOpen: () => void
  onRenameCommit: (value: string) => void
  onRenameCancel: () => void
}

function IconItem({ node, iconSrcSm, iconSrcLg, view, selected, cut, renaming, onSelect, onOpen, onRenameCommit, onRenameCancel }: ItemProps & { view: 'large' | 'small' | 'list' | 'thumbnails' }): ReactElement {
  const large = view === 'large'
  const thumbs = view === 'thumbnails'
  const tile = large || thumbs
  return (
    <button
      type="button"
      data-fs-path={node.path}
      data-selected={selected || undefined}
      data-cut={cut || undefined}
      className={`group/item pointer-events-none text-(--window-text) outline-none ${cut ? 'opacity-50 ' : ''}${tile ? 'self-start ' : ''}${thumbs
        ? 'w-24'
        : large ? 'w-18' : 'w-40 px-1 py-0.5'}`}
      onClick={renaming ? undefined : onSelect}
      onDoubleClick={renaming ? undefined : onOpen}
      onKeyDown={(event) => {
        if (!renaming && event.key === 'Enter') {
          event.preventDefault()
          onOpen()
        }
      }}
    >
      <IconTile
        icon={thumbs
          ? <Thumbnail node={node} iconSrc={iconSrcLg} />
          : (
              <img
                src={assetPath(large ? iconSrcLg : iconSrcSm)}
                alt=""
                className={`${large ? 'size-8' : 'size-4'} shrink-0 pixelated`}
                draggable={false}
              />
            )}
        label={renaming ? '' : node.name}
        labelSlot={renaming
          ? <RenameInput initial={node.name} onCommit={onRenameCommit} onCancel={onRenameCancel} />
          : undefined}
        selected={selected}
        variant={tile ? 'tile' : 'row'}
      />
    </button>
  )
}

const DETAILS_COLUMNS: CSSProperties = {
  gridTemplateColumns: 'minmax(180px, 1fr) 90px 150px 150px',
}

function SortArrow({ dir }: { dir: 'asc' | 'desc' }): ReactElement {
  return dir === 'asc'
    ? (
        <svg aria-hidden="true" width="7" height="4" viewBox="0 0 7 4" fill="currentColor" shapeRendering="crispEdges" className="shrink-0">
          <rect x="3" y="0" width="1" height="1" />
          <rect x="2" y="1" width="3" height="1" />
          <rect x="1" y="2" width="5" height="1" />
          <rect x="0" y="3" width="7" height="1" />
        </svg>
      )
    : (
        <svg aria-hidden="true" width="7" height="4" viewBox="0 0 7 4" fill="currentColor" shapeRendering="crispEdges" className="shrink-0">
          <rect x="0" y="0" width="7" height="1" />
          <rect x="1" y="1" width="5" height="1" />
          <rect x="2" y="2" width="3" height="1" />
          <rect x="3" y="3" width="1" height="1" />
        </svg>
      )
}

function DetailsHeaderCell({ label: text, sortKey, sort, onSort, align = 'left' }: {
  label: string
  sortKey: SortKey
  sort: SortState
  onSort: (key: SortKey) => void
  align?: 'left' | 'right'
}): ReactElement {
  const active = sort.key === sortKey
  return (
    <button
      type="button"
      onClick={() => onSort(sortKey)}
      className={`flex h-full min-w-0 items-center gap-1 bg-(--button-face) px-2 shadow-(--shadow-raised) outline-none ${align === 'right'
        ? 'justify-end'
        : ''}`}
    >
      <span className="truncate text-(--button-text)">{text}</span>
      {active && <SortArrow dir={sort.dir} />}
    </button>
  )
}

function DetailsRow({ node, iconSrcSm, selected, cut, renaming, onSelect, onOpen, onRenameCommit, onRenameCancel }: ItemProps): ReactElement {
  return (
    <button
      type="button"
      style={DETAILS_COLUMNS}
      data-fs-path={node.path}
      data-selected={selected || undefined}
      data-cut={cut || undefined}
      className={`group/item grid w-full items-center py-px text-left outline-none ${cut ? 'opacity-50' : ''}`}
      onClick={renaming ? undefined : onSelect}
      onDoubleClick={renaming ? undefined : onOpen}
      onKeyDown={(event) => {
        if (!renaming && event.key === 'Enter') {
          event.preventDefault()
          onOpen()
        }
      }}
    >
      <span className="flex min-w-0 items-center gap-1 pr-2 pl-1">
        <img src={assetPath(iconSrcSm)} alt="" className="size-4 shrink-0 pixelated" draggable={false} />
        {renaming
          ? <RenameInput initial={node.name} onCommit={onRenameCommit} onCancel={onRenameCancel} />
          : (
              <span className={`truncate ${selected ? 'bg-(--button-face) text-(--button-text) group-focus-within/selection:bg-(--hilight) group-focus-within/selection:text-(--hilight-text) group-focus-within/selection:group-focus-within/item:outline-dotted group-focus-within/selection:group-focus-within/item:outline-1 group-focus-within/selection:group-focus-within/item:outline-(--hilight-text)' : 'text-(--window-text)'}`}>
                {node.name}
              </span>
            )}
      </span>
      <span className="truncate pr-2 text-right text-(--window-text)">
        {node.type === 'folder'
          ? ''
          : formatSize(node.size)}
      </span>
      <span className="truncate px-2 text-(--window-text)">{node.kind}</span>
      <span className="truncate px-2 text-(--window-text)">{formatModified(node.modifiedAt)}</span>
    </button>
  )
}

export interface FileGridProps {
  nodes: VfsNode[]
  view: FileGridView
  active?: boolean
  selectedPath: string | null
  cutPath: string | null
  renamePath: string | null
  sort: SortState
  onSelect: (path: string | null) => void
  onOpen: (node: VfsNode) => void
  onSortByColumn: (key: SortKey) => void
  onRenameCommit: (path: string, value: string) => void
  onRenameCancel: () => void
}

export function FileGrid({
  nodes,
  view,
  active = true,
  selectedPath,
  cutPath,
  renamePath,
  sort,
  onSelect,
  onOpen,
  onSortByColumn,
  onRenameCommit,
  onRenameCancel,
}: FileGridProps): ReactElement {
  const desktopIconAssets = useDesktopIconAssets()
  const binHasItems = nodes.some(node => node.parentPath === RECYCLE_BIN_PATH)

  if (view === 'details') {
    return (
      <div className={`${active ? 'group/selection ' : ''}min-w-full`}>
        <div style={DETAILS_COLUMNS} className="sticky top-0 z-1 grid h-4.75">
          <DetailsHeaderCell label="Name" sortKey="name" sort={sort} onSort={onSortByColumn} />
          <DetailsHeaderCell label="Size" sortKey="size" sort={sort} onSort={onSortByColumn} align="right" />
          <DetailsHeaderCell label="Type" sortKey="type" sort={sort} onSort={onSortByColumn} />
          <DetailsHeaderCell label="Modified" sortKey="modified" sort={sort} onSort={onSortByColumn} />
        </div>
        {nodes.map(node => (
          <DetailsRow
            key={node.path}
            node={node}
            iconSrcSm={resolveNodeIconSrc(node, 'sm', desktopIconAssets, binHasItems)}
            iconSrcLg={resolveNodeIconSrc(node, 'lg', desktopIconAssets, binHasItems)}
            selected={selectedPath === node.path}
            cut={cutPath === node.path}
            renaming={renamePath === node.path}
            onSelect={() => onSelect(node.path)}
            onOpen={() => onOpen(node)}
            onRenameCommit={value => onRenameCommit(node.path, value)}
            onRenameCancel={onRenameCancel}
          />
        ))}
      </div>
    )
  }

  const containerClass
    = view === 'large'
      ? 'flex min-h-full w-full content-start flex-wrap gap-1 p-2'
      : view === 'thumbnails'
        ? 'flex min-h-full w-full content-start flex-wrap gap-2 p-2'
        : view === 'small'
          ? 'flex min-h-full w-full content-start flex-wrap gap-x-3 gap-y-0.5 p-2'
          : 'flex h-full content-start flex-col flex-wrap gap-x-4 p-2'

  return (
    <div className={`${active ? 'group/selection ' : ''}bg-(--window) ${containerClass}`}>
      {nodes.map(node => (
        <IconItem
          key={node.path}
          node={node}
          iconSrcSm={resolveNodeIconSrc(node, 'sm', desktopIconAssets, binHasItems)}
          iconSrcLg={resolveNodeIconSrc(node, 'lg', desktopIconAssets, binHasItems)}
          view={view}
          selected={selectedPath === node.path}
          cut={cutPath === node.path}
          renaming={renamePath === node.path}
          onSelect={() => onSelect(node.path)}
          onOpen={() => onOpen(node)}
          onRenameCommit={value => onRenameCommit(node.path, value)}
          onRenameCancel={onRenameCancel}
        />
      ))}
    </div>
  )
}
