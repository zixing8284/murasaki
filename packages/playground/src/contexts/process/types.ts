import type { ComponentType } from 'react'
import type { AppId } from './directory'

export interface ProcessComponentProps {
  windowId: string
}

export interface AppIcon {
  sm: string
  lg: string
}

export interface ProcessWindowPosition {
  top?: number | string
  right?: number | string
  bottom?: number | string
  left?: number | string
}

export interface ProcessBaseWindowConfig {
  contentClassName?: string
  className?: string
  disableMaximize?: boolean
  disableMinimize?: boolean
  disableResize?: boolean
  autoSize?: boolean
  autoSizeMinContent?: { width?: number, height?: number }
}

export interface ProcessDefaultWindowConfig extends ProcessBaseWindowConfig {
  type?: 'default'
}

export interface ProcessIframeWindowConfig extends ProcessBaseWindowConfig {
  type: 'iframe'
  src: string
}

export interface ProcessNoWindowConfig {
  type: 'none'
}

export type ProcessWindowConfig = ProcessDefaultWindowConfig | ProcessIframeWindowConfig | ProcessNoWindowConfig

export type StartMenuFolder = 'programs' | 'accessories' | 'documents' | 'settings'

export interface StartMenuPlacement {
  folder: StartMenuFolder
  order?: number
  label?: string
}

export interface QuickLaunchPlacement {
  order?: number
  title?: string
  alt?: string
}

export interface ProcessDirectoryEntry {
  name: string
  Component?: ComponentType<ProcessComponentProps>
  preload?: () => Promise<unknown>
  defaultTitle: string
  icon: AppIcon
  singleton?: boolean
  showOnDesktop?: boolean
  shortcut?: boolean
  startMenu?: StartMenuPlacement
  quickLaunch?: QuickLaunchPlacement
  autoOpenOnStartup?: boolean
  ephemeral?: boolean
  defaultSize?: { width?: number, height?: number }
  defaultPosition?: ProcessWindowPosition
  window?: ProcessWindowConfig
}

export type ProcessDirectory = Record<string, ProcessDirectoryEntry>

export interface Process {
  appId: AppId | (string & {})
  title: string
  minimized: boolean
  maximized: boolean
  componentWindow: HTMLElement | null
  ephemeral: boolean
  Component?: ComponentType<ProcessComponentProps>
  icon?: AppIcon
  launch?: ProcessLaunch
}

export type Processes = Record<string, Process>

export interface ProcessLaunch {
  nonce: number
  path: string
}

export interface ProcessContextState {
  processes: Processes
  foregroundId: string | null
  stackOrder: string[]
  container: HTMLElement | null
}

export interface ProcessContextActions {
  open: (appId: AppId, overrides?: { title?: string, launch?: { path: string } }) => void
  close: (id: string) => void
  activate: (id: string) => void
  minimize: (id: string) => void
  toggleMaximize: (id: string) => void
  restore: (id: string) => void
  minimizeAll: () => void
  deactivateAll: () => void
  handleTaskbarClick: (id: string) => void
  setContainer: (el: HTMLElement | null) => void
  linkElement: (id: string, el: HTMLElement | null) => void
  title: (id: string, newTitle: string) => void
  openEphemeral: (
    Component: ComponentType<ProcessComponentProps>,
    options: { id: string, title: string, icon?: AppIcon, singleton?: boolean },
  ) => void
}

export type ProcessContextValue = ProcessContextState & ProcessContextActions
