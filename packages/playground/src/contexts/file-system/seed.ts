import type { AppId } from '../process/directory'
import type { VfsNode } from './types'
import { ICON } from '../../lib/icons'
import { APP_ID } from '../process/directory'
import { associate } from './associations'
import { joinPath, ROOT_PATH } from './vfs-path'

interface SeedFile {
  type: 'file'
  name: string
  size: number
  mimeType?: string
  assetUrl?: string
  textContent?: string
  icon?: string
  kind?: string
  openApp?: AppId
  system?: boolean
}

interface SeedFolder {
  type: 'folder'
  name: string
  icon?: string
  system?: boolean
  hideInTree?: boolean
  children: SeedNode[]
}

type SeedNode = SeedFile | SeedFolder

const SEED_TIME = Date.UTC(1999, 11, 31, 12, 0, 0)

const README_TEXT = [
  'Welcome to My Documents.',
  '',
  'This folder lives in your browser (IndexedDB). Drag files in from your',
  'desktop, right-click to create new documents, and double-click to open',
  'them in the built-in viewers.',
  '',
  '— Murasaki',
].join('\r\n')

const tree: SeedFolder = {
  type: 'folder',
  name: ROOT_PATH,
  icon: ICON.desktop.sm,
  system: true,
  children: [
    {
      type: 'folder',
      name: 'My Computer',
      icon: ICON.myComputer.sm,
      system: true,
      children: [
        {
          type: 'folder',
          name: '3½ Floppy (A:)',
          icon: ICON.floppyDrive.sm,
          system: true,
          children: [],
        },
        {
          type: 'folder',
          name: '(C:)',
          icon: ICON.hardDrive.sm,
          system: true,
          children: [
            {
              type: 'folder',
              name: 'Downloads',
              icon: ICON.downloadsFolder.sm,
              children: [],
            },
            {
              type: 'folder',
              name: 'Program Files',
              system: true,
              children: [],
            },
            {
              type: 'folder',
              name: 'Windows',
              system: true,
              children: [],
            },
            {
              type: 'folder',
              name: 'dos',
              system: true,
              children: [],
            },
            {
              type: 'folder',
              name: 'My Documents',
              icon: ICON.folderMyDocs.sm,
              children: [
                {
                  type: 'folder',
                  name: 'Images',
                  children: [
                    {
                      type: 'file',
                      name: 'water.gif',
                      size: 82360,
                      mimeType: 'image/gif',
                      assetUrl: '/wallpaper/water.gif',
                    },
                    {
                      type: 'file',
                      name: 'clouds.gif',
                      size: 41200,
                      mimeType: 'image/gif',
                      assetUrl: '/wallpaper/animspace.gif',
                    },
                    {
                      type: 'file',
                      name: 'my-computer.png',
                      size: 3120,
                      mimeType: 'image/png',
                      assetUrl: '/icons/my-computer-32.png',
                    },
                  ],
                },
                {
                  type: 'folder',
                  name: 'Media',
                  children: [
                    { type: 'file', name: 'intro.wav', size: 220400 },
                  ],
                },
                {
                  type: 'file',
                  name: '1999.mp3',
                  size: 1242972,
                  mimeType: 'audio/mpeg',
                  assetUrl: '/sample/1999.mp3',
                },
                {
                  type: 'file',
                  name: 'Uncle fixed the music box.mp4',
                  size: 2518619,
                  mimeType: 'video/mp4',
                  assetUrl: '/sample/Uncle fixed the music box.mp4',
                },
                { type: 'file', name: 'SONATA8.WAV', size: 980400 },
                { type: 'file', name: 'GROOVE.MID', size: 18240 },
                {
                  type: 'file',
                  name: 'Welcome.pdf',
                  size: 676,
                  mimeType: 'application/pdf',
                  assetUrl: '/sample/welcome.pdf',
                },
                {
                  type: 'file',
                  name: 'README.TXT',
                  size: README_TEXT.length,
                  textContent: README_TEXT,
                },
                {
                  type: 'file',
                  name: 'empty.txt',
                  size: 0,
                  textContent: '',
                },
              ],
            },
            {
              type: 'file',
              name: 'autoexec.bat',
              size: 512,
              textContent: '@ECHO OFF\r\nPROMPT $P$G\r\n',
            },
            {
              type: 'file',
              name: 'config.sys',
              size: 384,
              textContent: 'DEVICE=C:\\WINDOWS\\HIMEM.SYS\r\n',
            },
          ],
        },
        {
          type: 'folder',
          name: '(D:)',
          icon: ICON.cdDrive.sm,
          system: true,
          children: [],
        },
        {
          type: 'folder',
          name: 'Control Panel',
          icon: ICON.controlPanel.sm,
          system: true,
          children: [
            {
              type: 'file',
              name: 'Display Properties',
              size: 0,
              icon: ICON.displaySettings.sm,
              kind: 'System Object',
              openApp: APP_ID.DISPLAY_PROPERTIES,
              system: true,
            },
            {
              type: 'file',
              name: 'Desktop Themes',
              size: 0,
              icon: ICON.themes.sm,
              kind: 'System Object',
              openApp: APP_ID.DESKTOP_THEMES,
              system: true,
            },
            {
              type: 'file',
              name: 'Mouse Properties',
              size: 0,
              icon: ICON.mouse.sm,
              kind: 'System Object',
              openApp: APP_ID.MOUSE_PROPERTIES,
              system: true,
            },
            {
              type: 'file',
              name: 'Taskbar Properties',
              size: 0,
              icon: ICON.taskbar.sm,
              kind: 'System Object',
              openApp: APP_ID.TASKBAR_PROPERTIES,
              system: true,
            },
          ],
        },
        {
          type: 'folder',
          name: 'Printers',
          icon: ICON.printer.sm,
          system: true,
          children: [],
        },
      ],
    },
    {
      type: 'folder',
      name: 'Network Neighborhood',
      icon: ICON.networkNeighborhood.sm,
      system: true,
      children: [
        {
          type: 'folder',
          name: 'Entire Network',
          icon: ICON.networkNeighborhood.sm,
          system: true,
          children: [],
        },
      ],
    },
    {
      type: 'folder',
      name: 'Recycle Bin',
      icon: ICON.recycleBin.sm,
      system: true,
      children: [],
    },
  ],
}

function flatten(node: SeedNode, parentPath: string, out: VfsNode[]): void {
  const path = joinPath(parentPath, node.name)

  if (node.type === 'folder') {
    out.push({
      path,
      parentPath,
      name: node.name,
      type: 'folder',
      icon: node.icon ?? ICON.folderClosed.sm,
      kind: 'File Folder',
      size: 0,
      createdAt: SEED_TIME,
      modifiedAt: SEED_TIME,
      system: node.system,
      hideInTree: node.hideInTree,
    })
    for (const child of node.children)
      flatten(child, path, out)
    return
  }

  const association = associate(node.name)
  out.push({
    path,
    parentPath,
    name: node.name,
    type: 'file',
    icon: node.icon ?? association.icon,
    kind: node.kind ?? association.kind,
    size: node.size,
    createdAt: SEED_TIME,
    modifiedAt: SEED_TIME,
    mimeType: node.mimeType,
    openApp: node.openApp ?? association.openApp,
    assetUrl: node.assetUrl,
    textContent: node.textContent,
    hasBlob: false,
    system: node.system,
  })
}

export function buildSeedNodes(): VfsNode[] {
  const nodes: VfsNode[] = []
  flatten(tree, '', nodes)
  return nodes
}

export const DEFAULT_PATH = 'Desktop/My Computer/(C:)/My Documents'

export const RECYCLE_BIN_PATH = 'Desktop/Recycle Bin'
