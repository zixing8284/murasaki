import type { Cancel } from '../../../lib/timing'
import { scheduleTimeout } from '../../../lib/timing'

export interface LocalImportError {
  fileName: string
  message: string
}

export interface AcceptedFile {
  file: File
  type: 'audio' | 'video'
  fileKey: string
}

export interface ImportScan {
  accepted: AcceptedFile[]
  firstError: LocalImportError | null
  failed: number
  duplicates: number
}

export interface AudioMetadata {
  title?: string
  artist?: string
  album?: string
  artwork?: Blob
}

const LOCAL_MEDIA_PROBE_TIMEOUT_MS = 4000
const VIDEO_EXTENSIONS = /\.(?:mp4|webm|ogv|mov|avi|mkv)$/i

let nextLocalId = 1

export function nextLocalTrackId(): string {
  const id = `local-${nextLocalId}`
  nextLocalId += 1
  return id
}

export function detectTrackType(file?: File): 'audio' | 'video' {
  if (file) {
    if (file.type.startsWith('video/'))
      return 'video'
    if (file.type.startsWith('audio/'))
      return 'audio'
    return VIDEO_EXTENSIONS.test(file.name)
      ? 'video'
      : 'audio'
  }
  return 'audio'
}

function canPlayMime(type: string, trackType: 'audio' | 'video'): boolean {
  const mime = type.trim()
  if (!mime)
    return true
  const mediaEl = document.createElement(trackType)
  return mediaEl.canPlayType(mime) !== ''
}

async function probeLocalMediaFile(file: File, trackType: 'audio' | 'video'): Promise<string | null> {
  if (!canPlayMime(file.type, trackType)) {
    return `This browser does not report support for ${file.type}.`
  }

  return await new Promise<string | null>((resolve) => {
    const probeUrl = URL.createObjectURL(file)
    const mediaEl = document.createElement(trackType)
    let settled = false
    let cancelTimeout: Cancel | undefined

    function cleanup(): void {
      mediaEl.removeEventListener('loadedmetadata', onLoadedMetadata)
      mediaEl.removeEventListener('error', onError)
      mediaEl.removeEventListener('stalled', onStalled)
      mediaEl.removeEventListener('abort', onAbort)
      cancelTimeout?.()
      mediaEl.pause()
      mediaEl.removeAttribute('src')
      mediaEl.load()
      URL.revokeObjectURL(probeUrl)
    }

    function finish(error: string | null): void {
      if (settled)
        return
      settled = true
      cleanup()
      resolve(error)
    }

    function onLoadedMetadata(): void {
      finish(null)
    }

    function onError(): void {
      finish(trackType === 'video'
        ? 'This video could not be decoded in this browser. The MP4 codec may be unsupported in Firefox.'
        : 'This audio file could not be decoded in this browser.')
    }

    function onStalled(): void {
      finish('The browser could not read metadata for this media file.')
    }

    function onAbort(): void {
      finish('Media loading was interrupted before playback started.')
    }

    cancelTimeout = scheduleTimeout(() => {
      finish('Timed out while checking media compatibility. The file may be encoded with an unsupported codec.')
    }, LOCAL_MEDIA_PROBE_TIMEOUT_MS)

    mediaEl.preload = 'metadata'
    mediaEl.addEventListener('loadedmetadata', onLoadedMetadata)
    mediaEl.addEventListener('error', onError)
    mediaEl.addEventListener('stalled', onStalled)
    mediaEl.addEventListener('abort', onAbort)
    mediaEl.src = probeUrl
    mediaEl.load()
  })
}

export async function scanLocalFiles(files: File[], existingKeys: Set<string>, isStale: () => boolean): Promise<ImportScan | null> {
  const accepted: AcceptedFile[] = []
  let firstError: LocalImportError | null = null
  let failed = 0
  let duplicates = 0

  for (const file of files) {
    const fileKey = JSON.stringify([file.name, file.size, file.lastModified])
    if (existingKeys.has(fileKey)) {
      duplicates += 1
      continue
    }
    existingKeys.add(fileKey)
    const type = detectTrackType(file)
    let error: string | null
    try {
      error = await probeLocalMediaFile(file, type)
    }
    catch (cause) {
      console.warn(`Could not check media file ${file.name}:`, cause)
      error = 'The browser could not check this media file.'
    }
    if (isStale())
      return null
    if (error) {
      failed += 1
      firstError ??= { fileName: file.name, message: error }
      continue
    }
    accepted.push({ file, type, fileKey })
  }

  return {
    accepted,
    firstError,
    failed,
    duplicates,
  }
}

export function describeImportScan({ firstError, failed, duplicates }: ImportScan): LocalImportError | null {
  if (firstError) {
    const summary = [
      failed > 1
        ? `${failed} files could not be opened.`
        : '',
      duplicates
        ? `${duplicates} duplicate file(s) were skipped.`
        : '',
    ].filter(Boolean).join(' ')
    return {
      ...firstError,
      message: [firstError.message, summary].filter(Boolean).join(' '),
    }
  }
  if (duplicates)
    return { fileName: '', message: `${duplicates} file(s) already in the playlist were skipped.` }
  return null
}

export async function readAudioMetadata(file: File): Promise<AudioMetadata | null> {
  try {
    const { parseBlob } = await import('music-metadata')
    const metadata = await parseBlob(file, { duration: false })
    const picture = metadata.common.picture?.[0]
    return {
      title: metadata.common.title || undefined,
      artist: metadata.common.artist,
      album: metadata.common.album,
      artwork: picture
        ? new Blob([
            new Uint8Array(picture.data),
          ], { type: picture.format })
        : undefined,
    }
  }
  catch (error) {
    console.warn(`Could not read metadata for ${file.name}:`, error)
    return null
  }
}
