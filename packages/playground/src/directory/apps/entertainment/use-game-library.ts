import type { GameMeta } from './catalog'
import { useState } from 'react'
import { request } from '../../../lib/http'
import { useKeyedLoad } from '../../../lib/react/use-keyed-load'
import { gameFileUrl, loadCatalog } from './catalog'
import { listInstalledGames, putInstalledGame, removeInstalledGame } from './game-store'

async function downloadGame(meta: GameMeta): Promise<number> {
  const res = await request(gameFileUrl(meta.file))
  if (!res.ok)
    throw new Error(`Download failed (${res.status})`)
  const bytes = await res.arrayBuffer()
  await putInstalledGame({
    id: meta.id,
    title: meta.title,
    file: meta.file,
    bytes,
    byteLength: bytes.byteLength,
    installedAt: Date.now(),
  })
  return bytes.byteLength
}

export interface LibraryEntry extends GameMeta {
  installed: boolean
  installing: boolean
  byteLength?: number
}

export interface GameLibrary {
  status: 'loading' | 'ready' | 'error'
  error: string | null
  entries: LibraryEntry[]
  install: (id: string) => Promise<void>
  remove: (id: string) => Promise<void>
}

export function useGameLibrary(): GameLibrary {
  const [catalog, setCatalog] = useState<GameMeta[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState<string | null>(null)
  const [sizes, setSizes] = useState<Record<string, number>>({})
  const [installing, setInstalling] = useState<Record<string, boolean>>({})

  useKeyedLoad(
    'catalog',
    signal => Promise.all([
      loadCatalog(signal),
      listInstalledGames(),
    ]),
    {
      onLoad([games, installed]) {
        setCatalog(games)
        setSizes(Object.fromEntries(installed.map(g => [g.id, g.byteLength])))
        setStatus('ready')
      },
      onError(cause) {
        setError(cause instanceof Error
          ? cause.message
          : String(cause))
        setStatus('error')
      },
    },
  )

  const install = async (id: string): Promise<void> => {
    const meta = catalog.find(game => game.id === id)
    if (!meta || installing[id])
      return
    setInstalling(prev => ({ ...prev, [id]: true }))
    await downloadGame(meta)
      .then(byteLength => setSizes(prev => ({ ...prev, [id]: byteLength })))
      .catch((cause: unknown) => {
        setError(cause instanceof Error
          ? cause.message
          : String(cause))
      })
      .finally(() => {
        setInstalling((prev) => {
          const next = { ...prev }
          delete next[id]
          return next
        })
      })
  }

  const remove = async (id: string): Promise<void> => {
    await removeInstalledGame(id)
    setSizes((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }

  const entries = catalog.map(game => ({
    ...game,
    installed: game.id in sizes,
    installing: installing[game.id] ?? false,
    byteLength: sizes[game.id],
  }))

  return {
    status,
    error,
    entries,
    install,
    remove,
  }
}
