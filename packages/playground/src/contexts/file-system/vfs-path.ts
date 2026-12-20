export const ROOT_PATH = 'Desktop'

export function joinPath(parentPath: string, name: string): string {
  return parentPath
    ? `${parentPath}/${name}`
    : name
}

export function getParentPath(path: string): string {
  const index = path.lastIndexOf('/')
  return index === -1
    ? ''
    : path.slice(0, index)
}

export function getName(path: string): string {
  const index = path.lastIndexOf('/')
  return index === -1
    ? path
    : path.slice(index + 1)
}

export function toSegments(path: string): string[] {
  return path.length === 0
    ? []
    : path.split('/')
}

export function fromSegments(segments: readonly string[]): string {
  return segments.join('/')
}

export function isAncestorOrSelf(maybeAncestor: string, path: string): boolean {
  return path === maybeAncestor || path.startsWith(`${maybeAncestor}/`)
}
