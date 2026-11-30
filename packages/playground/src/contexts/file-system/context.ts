import type { CreateFileOptions, FileClipboard, VfsNode } from './types'
import { createContext } from 'react'

export interface FileSystemContextValue {
  /** True until the starter tree has been seeded. */
  loading: boolean
  /** Bumped on every mutation so views can re-fetch. */
  revision: number
  /** Explorer's in-memory clipboard, shared by all open Explorer windows. */
  clipboard: FileClipboard | null
  setClipboard: (clipboard: FileClipboard | null) => void
  paste: (parentPath: string) => Promise<VfsNode>
  createFolder: (parentPath: string, desiredName?: string) => Promise<VfsNode>
  createFile: (parentPath: string, options: CreateFileOptions) => Promise<VfsNode>
  importFiles: (
    parentPath: string,
    files: File[],
    onProgress?: (completed: number, total: number) => void,
  ) => Promise<VfsNode[]>
  recycle: (path: string) => Promise<VfsNode | undefined>
  restore: (path: string) => Promise<VfsNode | undefined>
  rename: (path: string, newName: string) => Promise<VfsNode | undefined>
  saveTextFile: (path: string, text: string) => Promise<VfsNode | undefined>
}

export const FileSystemContext = createContext<FileSystemContextValue | null>(null)
