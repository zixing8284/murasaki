import { assetPath } from '../../../lib/asset-path'
import { request } from '../../../lib/http'

export interface GameMeta {
  id: string
  title: string
  genre: string
  controls: string
  description: string
  file: string
  width: number
  height: number
}

const GAMES_ROOT = '/programs/entertainment/games'

export function gameFileUrl(file: string): string {
  return assetPath(`${GAMES_ROOT}/${file}`)
}

export async function loadCatalog(signal?: AbortSignal): Promise<GameMeta[]> {
  const res = await request(assetPath(`${GAMES_ROOT}/catalog.json`), { signal })
  if (!res.ok)
    throw new Error(`Failed to load catalog (${res.status})`)
  const data = (await res.json()) as { games?: GameMeta[] }
  return data.games ?? []
}
