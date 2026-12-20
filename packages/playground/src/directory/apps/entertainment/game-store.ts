export interface InstalledGame {
  id: string
  title: string
  file: string
  bytes: ArrayBuffer
  byteLength: number
  installedAt: number
}

export interface InstalledGameMeta {
  id: string
  byteLength: number
  installedAt: number
}

const DB_NAME = 'murasaki-entertainment'
const DB_VERSION = 1
const STORE = 'games'

let dbPromise: Promise<IDBDatabase> | null = null

function openDb(): Promise<IDBDatabase> {
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE))
        db.createObjectStore(STORE, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return dbPromise
}

function run<T>(mode: IDBTransactionMode, make: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(db => new Promise<T>((resolve, reject) => {
    const request = make(db.transaction(STORE, mode).objectStore(STORE))
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }))
}

export async function listInstalledGames(): Promise<InstalledGameMeta[]> {
  const records = await run<InstalledGame[]>('readonly', store => store.getAll())
  return records.map(({ id, byteLength, installedAt }) => ({ id, byteLength, installedAt }))
}

export function getInstalledGame(id: string): Promise<InstalledGame | undefined> {
  return run<InstalledGame | undefined>('readonly', store => store.get(id))
}

export function putInstalledGame(game: InstalledGame): Promise<IDBValidKey> {
  return run<IDBValidKey>('readwrite', store => store.put(game))
}

export function removeInstalledGame(id: string): Promise<undefined> {
  return run<undefined>('readwrite', store => store.delete(id))
}
