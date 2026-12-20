import { requestPersistentStorage } from '../desktop-files/storage'
import { seedIfEmpty } from './db'

export function bootFileSystem(): Promise<void> {
  return requestPersistentStorage()
    .then(() => seedIfEmpty())
    .catch((error: unknown) => {
      console.error('File system boot failed:', error)
    })
}
