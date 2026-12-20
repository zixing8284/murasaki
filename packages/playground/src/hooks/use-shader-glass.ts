import type { RefObject } from 'react'
import { useRef, useState } from 'react'
import { useMountEffect } from '../lib/react/use-mount-effect'

interface SelfCaptureDisplayMediaOptions extends DisplayMediaStreamOptions {
  preferCurrentTab?: boolean
  selfBrowserSurface?: 'include' | 'exclude'
  surfaceSwitching?: 'include' | 'exclude'
}

interface CropTargetStatic {
  fromElement: (element: Element) => Promise<unknown>
}

interface CroppableVideoTrack extends MediaStreamTrack {
  cropTo: (target: unknown) => Promise<void>
}

export interface ShaderGlassController {
  active: boolean
  supported: boolean
  stream: MediaStream | null
  error: string | null
  start: () => Promise<void>
  stop: () => void
}

type CaptureResult = { ok: true, stream: MediaStream } | { ok: false, error: string }

function getCropTarget(): CropTargetStatic | undefined {
  return (globalThis as unknown as { CropTarget?: CropTargetStatic }).CropTarget
}

function isSupported(): boolean {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices)
    return false
  if (typeof navigator.mediaDevices.getDisplayMedia !== 'function')
    return false
  const cropTarget = getCropTarget()
  return typeof cropTarget?.fromElement === 'function'
}

function stopStream(stream: MediaStream | null): void {
  if (!stream)
    return
  for (const track of stream.getTracks()) track.stop()
}

async function captureElement(target: HTMLElement, cropTargetApi: CropTargetStatic, onEnded: () => void): Promise<CaptureResult> {
  let media: MediaStream | null = null
  try {
    const options: SelfCaptureDisplayMediaOptions = {
      video: { frameRate: 60 },
      audio: false,
      preferCurrentTab: true,
      selfBrowserSurface: 'include',
      surfaceSwitching: 'exclude',
    }
    media = await navigator.mediaDevices.getDisplayMedia(options)

    const [track] = media.getVideoTracks()
    if (!track)
      throw new Error('No video track')

    const cropTarget = await cropTargetApi.fromElement(target)
    await (track as CroppableVideoTrack).cropTo(cropTarget)
    track.addEventListener('ended', onEnded)

    return { ok: true, stream: media }
  }
  catch (err) {
    stopStream(media)
    return {
      ok: false,
      error: err instanceof Error
        ? err.name
        : 'error',
    }
  }
}

export function useShaderGlass(
  targetRef: RefObject<HTMLElement | null>,
): ShaderGlassController {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const stop = (): void => {
    stopStream(streamRef.current)
    streamRef.current = null
    setStream(null)
  }

  const start = async (): Promise<void> => {
    const target = targetRef.current
    const cropTargetApi = getCropTarget()
    if (!target || !cropTargetApi)
      return

    setError(null)
    const result = await captureElement(target, cropTargetApi, stop)
    if (result.ok) {
      streamRef.current = result.stream
      setStream(result.stream)
      return
    }
    streamRef.current = null
    setStream(null)
    setError(result.error)
  }

  useMountEffect(() => stop)

  return {
    active: stream !== null,
    supported: isSupported(),
    stream,
    error,
    start,
    stop,
  }
}
