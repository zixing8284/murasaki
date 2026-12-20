import type { AppId } from '../process/directory'

export type VfsNodeType = 'folder' | 'file'

export interface FileClipboard {
  path: string
  operation: 'cut' | 'copy'
}

export interface VfsNode {
  path: string
  parentPath: string
  name: string
  type: VfsNodeType
  icon: string
  kind: string
  size: number
  createdAt: number
  modifiedAt: number
  mimeType?: string
  openApp?: AppId
  hasBlob?: boolean
  assetUrl?: string
  textContent?: string
  system?: boolean
  hideInTree?: boolean
  originalPath?: string
  deletedAt?: number
}

export interface CreateFileOptions {
  name: string
  kind: string
  icon: string
  mimeType?: string
  openApp?: AppId
  blob?: Blob
  textContent?: string
  size?: number
}
