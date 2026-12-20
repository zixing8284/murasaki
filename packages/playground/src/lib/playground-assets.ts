export const ASSET_MANIFEST_PUBLIC_PATH = '/playground-assets.json'

export const DESKTOP_WALLPAPER_IMAGE = '/wallpaper/animspace.gif'
export const DESKTOP_MEDIA_ICON = '/icons/folder-my-docs-32.png'

export const NETWORK_ONLINE_ICONS = [
  '/icons/network-partial-on-off-16.png',
  '/icons/network-partial-off-on-16.png',
  '/icons/network-connected-16.png',
] as const

export const NETWORK_OFFLINE_ICON = '/icons/network-disconnected-16.png'

export const VOLUME_ICON = '/icons/volume-on-16.png'
export const VOLUME_MUTED_ICON = '/icons/volume-muted-16.png'

export const IE_TOOLBAR_ICONS = {
  favorites: '/icons/favorites-16.png',
  home: '/icons/homepage-16.png',
  html: '/icons/html-file-16.png',
  mail: '/icons/mailbox-16.png',
  print: '/icons/printer-16.png',
  refresh: '/icons/refresh-20.png',
  search: '/icons/search-web-16.png',
  stop: '/icons/no-entry-16.png',
  windows: '/icons/windows-logo-16.png',
} as const

export const PREVIEW_TASKBAR_LOGO = '/icons/windows-logo-16.png'
export const THEME_PREVIEW_RECYCLE_BIN = '/icons/recycle-bin-32.png'
export const MEDIA_PLAYER_EMPTY_BACKGROUND = '/icons/media/mediaplayer-bg.png'

export const TASKBAR_SETTINGS_PREVIEW = '/icons/taskbar-settings.png'

export const EXPLORER_TOOLBAR_ICONS = {
  back: '/icons/explorer/back.png',
  backDisabled: '/icons/explorer/back-disabled.png',
  forward: '/icons/explorer/forward.png',
  forwardDisabled: '/icons/explorer/forward-disabled.png',
  up: '/icons/explorer/upfolder.png',
  cut: '/icons/explorer/cut.png',
  copy: '/icons/explorer/copy.png',
  paste: '/icons/explorer/paste.png',
  properties: '/icons/explorer/properties.png',
  views: '/icons/explorer/details.png',
  folders: '/icons/explorer/foldersview.png',
  search: '/icons/search-file-16.png',
} as const

export const SYSTEM_CURSORS = [
  '/cursor/normal.cur',
  '/cursor/busy.cur',
  '/cursor/working.cur',
  '/cursor/link.cur',
  '/cursor/help.cur',
  '/cursor/text.cur',
  '/cursor/not-allowed.cur',
  '/cursor/ew-resize.cur',
  '/cursor/nwse-resize.cur',
] as const

export function uniquePaths(paths: readonly (string | undefined | null)[]): string[] {
  const seen = new Set<string>()
  for (const path of paths) {
    if (path)
      seen.add(path)
  }
  return Array.from(seen)
}
