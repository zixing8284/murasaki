export function assetPath(path: string): string {
  const base = import.meta.env.BASE_URL
  if (path.startsWith('/')) {
    return `${base.replace(/\/$/, '')}${path}`
  }
  return `${base}${path}`
}
