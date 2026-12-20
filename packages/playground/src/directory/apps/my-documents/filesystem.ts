import { ICON } from '../../../lib/icons'

export const FS_ICONS = {
  folder: ICON.folderClosed.sm,
  folderOpen: ICON.folderOpen.sm,
  myComputer: ICON.myComputer.sm,
} as const

export function formatAddress(path: readonly string[]): string {
  const driveIndex = path.findIndex(name => /^\([A-Z]:\)$/.test(name))
  if (driveIndex === -1)
    return path[path.length - 1] ?? ''
  const drive = path[driveIndex].replace(/[()]/g, '')
  const rest = path.slice(driveIndex + 1)
  return rest.length > 0
    ? `${drive}\\${rest.join('\\')}`
    : `${drive}\\`
}

export function formatSize(bytes: number): string {
  if (bytes === 0)
    return '0 bytes'
  if (bytes < 1024)
    return `${bytes} bytes`
  const kb = bytes / 1024
  if (kb < 1024) {
    return `${kb < 10
      ? kb.toFixed(1)
      : Math.round(kb)}KB`
  }
  const mb = kb / 1024
  return `${mb.toFixed(1)}MB`
}

export function formatModified(epochMs: number): string {
  const date = new Date(epochMs)
  const month = date.getMonth() + 1
  const day = date.getDate()
  const year = String(date.getFullYear()).slice(-2)
  let hours = date.getHours()
  const meridiem = hours >= 12
    ? 'PM'
    : 'AM'
  hours = hours % 12 || 12
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${month}/${day}/${year} ${hours}:${minutes} ${meridiem}`
}
