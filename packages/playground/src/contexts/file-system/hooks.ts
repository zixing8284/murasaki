import type { FileSystemContextValue } from './context'
import type { VfsNode } from './types'
import { use, useState } from 'react'
import { assetPath } from '../../lib/asset-path'
import { useKeyedLoad } from '../../lib/react/use-keyed-load'
import { FileSystemContext } from './context'
import { getAllNodes, getNode, listChildren, readBlob } from './db'

function isRenderableNode(node: VfsNode): boolean {
  if (node.type !== 'file')
    return true
  return !!node.hasBlob || !!node.assetUrl || node.textContent != null
}

export function useFileSystem(): FileSystemContextValue {
  const context = use(FileSystemContext)
  if (!context) {
    throw new Error('useFileSystem must be used within a <FileSystemProvider>')
  }
  return context
}

export function useFolderChildren(parentPath: string | null): { children: VfsNode[], loading: boolean } {
  const { revision } = useFileSystem()
  const [result, setResult] = useState<{ path: string, revision: number, children: VfsNode[] } | null>(null)

  useKeyedLoad(
    parentPath == null
      ? null
      : `${parentPath}@${revision}`,
    () => listChildren(parentPath!),
    {
      onLoad: children => setResult({
        path: parentPath!,
        revision,
        children: children.filter(isRenderableNode),
      }),
      onError: () => setResult({ path: parentPath!, revision, children: [] }),
    },
  )

  if (parentPath == null)
    return { children: [], loading: false }
  const upToDate = result?.path === parentPath && result?.revision === revision
  return { children: result?.children ?? [], loading: !upToDate }
}

export function useAllNodes(): VfsNode[] {
  const { revision } = useFileSystem()
  const [nodes, setNodes] = useState<VfsNode[]>([])

  useKeyedLoad(String(revision), () => getAllNodes(), { onLoad: setNodes })

  return nodes
}

export function useVfsNode(path: string | null): VfsNode | null {
  const { revision } = useFileSystem()
  const [node, setNode] = useState<VfsNode | null>(null)

  useKeyedLoad(
    path == null
      ? null
      : `${path}@${revision}`,
    () => getNode(path!),
    {
      onLoad: next => setNode(next ?? null),
    },
  )

  return path == null
    ? null
    : node
}

export function useVfsImageSrc(node: Pick<VfsNode, 'path' | 'type' | 'assetUrl' | 'hasBlob'> | null): string | null {
  const path = node?.path ?? null
  const assetUrl = node?.assetUrl ?? null
  const hasBlob = node?.hasBlob ?? false
  const isFile = node?.type === 'file'
  const [blobResult, setBlobResult] = useState<{ path: string, src: string } | null>(null)

  useKeyedLoad(
    isFile && path != null && !assetUrl && hasBlob
      ? path
      : null,
    async () => {
      const blob = await readBlob(path!)
      return blob
        ? URL.createObjectURL(blob)
        : null
    },
    {
      onLoad(url) {
        if (url)
          setBlobResult({ path: path!, src: url })
      },
      dispose(url) {
        if (url)
          URL.revokeObjectURL(url)
      },
    },
  )

  if (!isFile || path == null)
    return null
  if (assetUrl)
    return assetPath(assetUrl)
  if (!hasBlob)
    return null
  return blobResult?.path === path
    ? blobResult.src
    : null
}
