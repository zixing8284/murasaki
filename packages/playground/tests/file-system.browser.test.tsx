import { afterEach, describe, expect, it } from 'vitest'
import { createFile, createFolder, getNode, listChildren, pasteNode, readBlob, recycleNode, restoreNode, seedIfEmpty } from '../src/contexts/file-system/db'
import { DEFAULT_PATH, RECYCLE_BIN_PATH } from '../src/contexts/file-system/seed'
import { isAncestorOrSelf } from '../src/contexts/file-system/vfs-path'
import { ICON } from '../src/lib/icons'
import { openPlaygroundDatabase } from '../src/lib/persistence/database'
import { PLAYGROUND_INDEXED_DB } from '../src/lib/persistence/schema'

const cleanupRoots: string[] = []

afterEach(async () => {
  if (cleanupRoots.length === 0)
    return

  const database = await openPlaygroundDatabase()
  await new Promise<void>((resolve, reject) => {
    const stores = PLAYGROUND_INDEXED_DB.stores
    const tx = database.transaction([stores.fileSystemNodes, stores.fileSystemBlobs], 'readwrite')
    const nodeStore = tx.objectStore(stores.fileSystemNodes)
    const blobStore = tx.objectStore(stores.fileSystemBlobs)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Failed to clean up file-system test data'))
    tx.onabort = () => reject(tx.error ?? new Error('File-system test cleanup was aborted'))
    const request = nodeStore.getAll()
    request.onsuccess = () => {
      for (const node of request.result) {
        if (cleanupRoots.some(root => isAncestorOrSelf(root, node.path))) {
          nodeStore.delete(node.path)
          blobStore.delete(node.path)
        }
      }
    }
    request.onerror = () => reject(request.error ?? new Error('Failed to read file-system test data'))
  })
  database.close()
  cleanupRoots.length = 0
})

describe('virtual file-system clipboard', () => {
  it('copies subtree blobs, moves cut items, and restores recycled items', async () => {
    await seedIfEmpty()
    const suffix = crypto.randomUUID()
    const source = await createFolder(DEFAULT_PATH, ICON.folderClosed.sm, `Clipboard source ${suffix}`)
    const destination = await createFolder(DEFAULT_PATH, ICON.folderClosed.sm, `Clipboard destination ${suffix}`)
    cleanupRoots.push(source.path, destination.path)

    const file = await createFile(source.path, {
      name: 'notes.txt',
      kind: 'Text Document',
      icon: ICON.textFile.sm,
      mimeType: 'text/plain',
      blob: new Blob(['original contents'], { type: 'text/plain' }),
    })

    const firstCopy = await pasteNode({ path: file.path, operation: 'copy' }, source.path)
    const secondCopy = await pasteNode({ path: file.path, operation: 'copy' }, source.path)
    expect(firstCopy.name).toBe('Copy of notes.txt')
    expect(secondCopy.name).toBe('Copy of notes (2).txt')
    expect(await (await readBlob(firstCopy.path))?.text()).toBe('original contents')
    await expect(pasteNode({ path: source.path, operation: 'copy' }, source.path)).rejects.toThrow('itself')
    await expect(pasteNode({ path: source.path, operation: 'cut' }, file.path)).rejects.toThrow()

    const copiedFolder = await pasteNode({ path: source.path, operation: 'copy' }, destination.path)
    cleanupRoots.push(copiedFolder.path)
    const copiedFile = (await listChildren(copiedFolder.path)).find(child => child.name === file.name)
    if (!copiedFile)
      throw new Error('The copied file was not created.')
    expect(copiedFile.name).toBe(file.name)
    expect(await (await readBlob(copiedFile.path))?.text()).toBe('original contents')
    expect(await getNode(file.path)).toBeDefined()

    const moved = await pasteNode({ path: file.path, operation: 'cut' }, destination.path)
    expect(await getNode(file.path)).toBeUndefined()
    expect(moved.parentPath).toBe(destination.path)

    const recycled = await recycleNode(moved.path)
    if (!recycled)
      throw new Error('The file was not moved into the Recycle Bin.')
    cleanupRoots.push(recycled.path)
    expect(recycled.parentPath).toBe(RECYCLE_BIN_PATH)
    const restored = await restoreNode(recycled.path)
    expect(restored?.path).toBe(moved.path)
    expect(await getNode(moved.path)).toBeDefined()
    expect(await restoreNode(moved.path)).toBeUndefined()
  })
})
