export interface IconAsset {
  sm: string
  lg: string
}

const ROOT = '/icons'

function px16(name: string): IconAsset {
  const path = `${ROOT}/${name}-16.png`
  return { sm: path, lg: path }
}

function px16x32(name: string): IconAsset {
  return { sm: `${ROOT}/${name}-16.png`, lg: `${ROOT}/${name}-32.png` }
}

function custom(sm: string, lg: string): IconAsset {
  return { sm, lg }
}

export const ICON = {
  murasaki: px16x32('murasaki'),
  myComputer: px16x32('my-computer'),
  internetExplorer: px16x32('internet-explorer'),
  webFile: custom(`${ROOT}/web_file-16.png`, `${ROOT}/web-file-32.png`),
  notepad: px16x32('notepad'),
  displaySettings: px16x32('display-settings'),
  settings: custom(`${ROOT}/settings-16.png`, `${ROOT}/control-panel-32.png`),
  controlPanel: px16x32('control-panel'),
  mouse: px16x32('mouse'),
  paint: px16x32('paint'),
  themes: px16x32('themes'),
  mediaPlayer: px16x32('media-player'),
  entertainment: px16x32('entertainment'),
  minesweeper: px16x32('minesweeper'),
  solitaire: px16x32('solitaire'),
  freecell: px16x32('freecell'),
  skifree: px16x32('skifree'),
  outlookExpress: px16x32('outlook-express'),
  usersGreen: px16x32('users-green'),
  webamp: px16x32('webamp'),
  folderMyDocs: px16x32('folder-my-docs'),
  taskbar: px16('taskbar'),

  windowsUpdate: px16x32('windows-update'),
  programGroup: px16x32('program-group'),
  searchFile: px16x32('search-file'),
  searchComputer: px16x32('search-computer'),
  searchWeb: px16x32('search-web'),
  favorites: px16x32('favorites'),
  help: px16x32('help'),
  consolePrompt: px16x32('console-prompt'),
  logOff: px16x32('log-off'),
  shutDown: px16x32('shut-down'),
  calculator: px16('calculator'),
  printer: px16x32('printer'),
  windowsButton: px16x32('windows-button'),

  showDesktop: px16('show-desktop'),

  folderClosed: px16x32('folder-closed'),
  folderOpen: px16x32('folder-open'),
  downloadsFolder: px16x32('downloads-folder'),
  desktop: px16x32('desktop'),
  hardDrive: px16x32('hard-drive'),
  floppyDrive: px16x32('floppy-drive'),
  cdDrive: px16x32('cd-drive'),
  networkNeighborhood: px16x32('network-neighborhood'),
  recycleBin: px16x32('recycle-bin'),
  recycleBinFull: px16x32('recycle-bin-full'),
  textFile: px16x32('text-file'),
  documentFile: px16x32('document-file'),
  audioFile: px16x32('audio-file'),
  midiFile: px16x32('midi-file'),
  imageFile: px16x32('image-file'),
  htmlFile: px16x32('html-file'),
} satisfies Record<string, IconAsset>

export type IconName = keyof typeof ICON

const largeIcons = new Map(Object.values(ICON).map(({ sm, lg }) => [sm, lg]))

export function getLargeIconPath(path: string): string {
  return largeIcons.get(path) ?? path
}

export function getAllIconPaths(): string[] {
  const seen = new Set<string>()
  for (const asset of Object.values(ICON)) {
    seen.add(asset.sm)
    seen.add(asset.lg)
  }
  return Array.from(seen)
}
