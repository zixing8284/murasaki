import type { ReactElement } from 'react'
import type { GameMeta } from '../catalog'
import { Button } from '@murasaki-io/react98'
import { useState } from 'react'
import { getInstalledGame } from '../game-store'
import { loadRuffle } from '../use-ruffle'

interface GamePlayerProps {
  game: GameMeta
  token: number
  onStop: () => void
  onRestart: () => void
}

async function mountGame(host: HTMLElement, gameId: string): Promise<() => void> {
  const record = await getInstalledGame(gameId)
  if (!record)
    throw new Error('This game is not installed')
  const source = await loadRuffle()
  const player = source.createPlayer()
  player.style.width = '100%'
  player.style.height = '100%'
  player.config = {
    autoplay: 'on',
    unmuteOverlay: 'hidden',
    contextMenu: 'off',
    splashScreen: false,
    warnOnUnsupportedContent: false,
    logLevel: 'error',
  }
  host.appendChild(player)
  const objectUrl = URL.createObjectURL(
    new Blob([record.bytes], { type: 'application/x-shockwave-flash' }),
  )
  player.load(objectUrl)
  return () => {
    player.remove()
    URL.revokeObjectURL(objectUrl)
  }
}

export function GamePlayer({ game, token, onStop, onRestart }: GamePlayerProps): ReactElement {
  const [error, setError] = useState<string | null>(null)

  const attachPlayer = (host: HTMLDivElement | null): (() => void) | undefined => {
    if (!host)
      return
    let cancelled = false
    let dispose: (() => void) | undefined
    setError(null)
    mountGame(host, game.id)
      .then((cleanup) => {
        if (cancelled)
          cleanup()
        else
          dispose = cleanup
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(cause instanceof Error
            ? cause.message
            : String(cause))
        }
      })
    return () => {
      cancelled = true
      dispose?.()
    }
  }

  return (
    <div className="flex h-full flex-col bg-(--button-face)">
      <div className="flex shrink-0 items-center gap-2 border-b border-(--button-shadow) p-1">
        <Button onClick={onStop}>Stop</Button>
        <Button onClick={onRestart}>Restart</Button>
        <span className="ml-auto pr-1 text-(--button-shadow)">{game.controls}</span>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center bg-black">
        <div key={`${game.id}:${token}`} ref={attachPlayer} className="h-full w-full" />
        {error
          ? (
              <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-(--desktop-text)">
                {error}
              </div>
            )
          : null}
      </div>
    </div>
  )
}
