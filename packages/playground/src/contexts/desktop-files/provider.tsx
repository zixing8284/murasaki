import type { ReactNode } from 'react'
import type { DesktopFileLaunchRequest } from './context'
import type { DesktopMediaFileEntry } from './storage'
import { startTransition, useState } from 'react'
import { useMountEffect } from '../../lib/react/use-mount-effect'
import { DesktopFilesContext } from './context'
import {
  getDesktopMediaFile,
  isSupportedDesktopMediaFile,
  listDesktopMediaFiles,
  requestPersistentStorage,
  saveDesktopMediaFile,
} from './storage'

function loadDesktopMedia(): Promise<DesktopMediaFileEntry[] | null> {
  return requestPersistentStorage()
    .then(() => listDesktopMediaFiles())
    .catch(() => null)
}

export function DesktopFilesProvider({ children }: { children: ReactNode }): React.ReactElement {
  const [items, setItems] = useState<DesktopMediaFileEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [launchRequest, setLaunchRequest] = useState<DesktopFileLaunchRequest | null>(null)

  useMountEffect(() => {
    let active = true
    void loadDesktopMedia().then((nextItems) => {
      if (!active)
        return
      setLoading(false)
      if (nextItems) {
        startTransition(() => {
          setItems(nextItems)
        })
      }
    })
    return () => {
      active = false
    }
  })

  const importFiles = async (incomingFiles: Iterable<File>): Promise<DesktopMediaFileEntry[]> => {
    const allFiles = Array.from(incomingFiles)
    if (allFiles.length === 0) {
      return []
    }

    const acceptedFiles: File[] = []
    const rejectedFiles: File[] = []

    for (const file of allFiles) {
      if (isSupportedDesktopMediaFile(file)) {
        acceptedFiles.push(file)
      }
      else {
        rejectedFiles.push(file)
      }
    }

    if (acceptedFiles.length === 0) {
      const rejectedNames = rejectedFiles.map(file => file.name).join(', ')
      throw new Error(`No supported files were provided. Rejected ${rejectedFiles.length} file(s): ${rejectedNames}.`)
    }

    if (rejectedFiles.length > 0) {
      const rejectedNames = rejectedFiles.map(file => file.name).join(', ')
      console.warn(`Imported ${acceptedFiles.length} supported file(s) and rejected ${rejectedFiles.length} unsupported file(s): ${rejectedNames}.`)
    }

    await requestPersistentStorage()

    const createdItems = await Promise.all(acceptedFiles.map(saveDesktopMediaFile))

    startTransition(() => {
      setItems(prev => [
        ...prev,
        ...createdItems,
      ])
    })

    return createdItems
  }

  const requestOpenInMediaPlayer = (fileId: string): void => {
    setLaunchRequest(prev => ({
      nonce: (prev?.nonce ?? 0) + 1,
      fileId,
    }))
  }

  const clearLaunchRequest = (request: DesktopFileLaunchRequest): void => {
    setLaunchRequest(current => current === request
      ? null
      : current)
  }

  const getFile = async (id: string): Promise<File | null> => {
    const file = await getDesktopMediaFile(id)
    if (file) {
      return file
    }

    startTransition(() => {
      setItems(prev => prev.filter(item => item.id !== id))
    })
    return null
  }

  const refresh = async (): Promise<void> => {
    const nextItems = await listDesktopMediaFiles()
    startTransition(() => {
      setItems(nextItems)
    })
  }

  const value = {
    items,
    loading,
    importFiles,
    getFile,
    requestOpenInMediaPlayer,
    launchRequest,
    clearLaunchRequest,
    refresh,
  }

  return (
    <DesktopFilesContext value={value}>
      {children}
    </DesktopFilesContext>
  )
}
