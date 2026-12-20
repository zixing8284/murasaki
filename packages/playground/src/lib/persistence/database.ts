import { PLAYGROUND_INDEXED_DB } from './schema'

const { name: DATABASE_NAME, version: DATABASE_VERSION, stores } = PLAYGROUND_INDEXED_DB

function applySchema(database: IDBDatabase): void {
  for (const storeName of [stores.desktopMediaFiles, stores.wallpaperImages]) {
    if (!database.objectStoreNames.contains(storeName)) {
      database.createObjectStore(storeName, { keyPath: 'id' })
    }
  }

  if (!database.objectStoreNames.contains(stores.fileSystemNodes)) {
    const nodeStore = database.createObjectStore(stores.fileSystemNodes, { keyPath: 'path' })
    nodeStore.createIndex('parentPath', 'parentPath', { unique: false })
  }

  if (!database.objectStoreNames.contains(stores.fileSystemBlobs)) {
    database.createObjectStore(stores.fileSystemBlobs, { keyPath: 'path' })
  }
}

export function openPlaygroundDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)

    request.onupgradeneeded = () => {
      applySchema(request.result)
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Failed to open playground database'))
  })
}
