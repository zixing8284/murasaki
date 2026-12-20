import type { RefObject } from 'react'
import type { AppId } from '../../contexts/process/directory'
import type { IconAsset } from '../../lib/icons'
import {
  Menu,
  MenuItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
} from '@murasaki-io/react98'
import { useState } from 'react'
import { getStartMenuApps, preloadApp } from '../../contexts/process/directory'
import { useProcessActions } from '../../contexts/process/hooks'
import { useTaskbarSettings } from '../../contexts/taskbar-settings'
import { assetPath } from '../../lib/asset-path'
import { ICON as ICONS } from '../../lib/icons'
import { useEventListener } from '../../lib/react/use-event-listener'

interface StartMenuProps {
  onClose: () => void
  anchorRef: RefObject<HTMLElement | null>
  screenRef: RefObject<HTMLElement | null>
  isMobile?: boolean
}

interface StartIconProps {
  src: IconAsset
  large?: boolean
}

function StartIcon({ src, large = false }: StartIconProps): React.ReactElement {
  return (
    <img
      src={assetPath(large ? src.lg : src.sm)}
      alt=""
      className={`${large ? 'size-8' : 'size-4'} pixelated`}
      draggable={false}
    />
  )
}

const ICON = {
  windowsUpdate: ICONS.windowsUpdate,
  programs: ICONS.programGroup,
  documents: ICONS.folderMyDocs,
  settings: ICONS.settings,
  find: ICONS.searchFile,
  help: ICONS.help,
  run: ICONS.consolePrompt,
  logOff: ICONS.logOff,
  shutDown: ICONS.shutDown,
  accessories: ICONS.programGroup,
  notepad: ICONS.notepad,
  calculator: ICONS.calculator,
  paint: ICONS.paint,
  printers: ICONS.printer,
  findFiles: ICONS.searchFile,
  findComputer: ICONS.searchComputer,
  findWeb: ICONS.searchWeb,
} as const

const PROGRAMS = getStartMenuApps('programs')
const ACCESSORIES = getStartMenuApps('accessories')
const DOCUMENTS = getStartMenuApps('documents')
const SETTINGS = getStartMenuApps('settings')

export function StartMenu({ onClose, anchorRef, screenRef, isMobile = false }: StartMenuProps): React.ReactElement {
  const { open } = useProcessActions()
  const { smallStartIcons } = useTaskbarSettings()
  const bigTop = !smallStartIcons
  const [maxHeight, setMaxHeight] = useState<number | undefined>(undefined)

  const measure = (): void => {
    const anchor = anchorRef.current
    const screen = screenRef.current
    if (!anchor || !screen)
      return
    const rect = anchor.getBoundingClientRect()
    const screenRect = screen.getBoundingClientRect()
    const next = Math.max(0, rect.top - screenRect.top - 4)
    setMaxHeight(prev => (prev === next
      ? prev
      : next))
  }

  const measureOnAttach = (panel: HTMLDivElement | null): void => {
    if (panel)
      measure()
  }

  useEventListener(window, 'resize', measure)
  useEventListener(window, 'scroll', measure, { capture: true })

  useEventListener(window, 'keydown', (event) => {
    if (event.key === 'Escape')
      onClose()
  })
  useEventListener(window, 'pointerdown', (event) => {
    if (isMobile || !(event.target instanceof Node))
      return
    if (anchorRef.current?.contains(event.target))
      return
    if (event.target instanceof Element && event.target.closest('[data-start-menu]'))
      return
    onClose()
  }, { capture: true })
  useEventListener(window, 'blur', () => {
    if (!isMobile)
      onClose()
  })

  const launch = (appId: AppId): void => {
    preloadApp(appId)
    open(appId)
    onClose()
  }

  if (isMobile) {
    const mobileApps = [
      ...PROGRAMS,
      ...ACCESSORIES,
      ...DOCUMENTS,
      ...SETTINGS,
    ]

    return (
      <>
        <div
          className="absolute inset-0 z-246 bg-black/20"
          role="presentation"
          aria-hidden="true"
          onClick={onClose}
        />

        <div className="absolute inset-x-2 bottom-[calc(env(safe-area-inset-bottom)+0.5rem)] z-247 rounded-none border border-(--button-shadow) bg-(--button-face) shadow-(--shadow-raised)">
          <div className="flex items-center justify-between border-b border-b-(--button-shadow) bg-linear-to-b from-(--active-title) to-(--gradient-active-title) px-3 py-2 text-(--title-text)">
            <span className="text-[11px]">Start</span>
            <button type="button" className="border border-(--button-shadow) bg-(--button-face) px-2 py-0.5 text-[10px] shadow-(--shadow-raised) active:shadow-(--shadow-sunken)" onClick={onClose}>Close</button>
          </div>

          <div className="max-h-[60vh] overflow-y-auto overscroll-contain p-2">
            <div className="grid grid-cols-2 gap-2">
              {mobileApps.map(app => (
                <button
                  key={app.appId}
                  type="button"
                  className="flex items-center gap-2 border border-(--button-shadow) bg-(--button-face) px-2 py-2 text-left shadow-(--shadow-raised) active:shadow-(--shadow-sunken)"
                  onClick={() => launch(app.appId)}
                  onPointerEnter={() => preloadApp(app.appId)}
                  onFocus={() => preloadApp(app.appId)}
                >
                  <StartIcon src={app.icon} />
                  <span className="truncate text-[11px]">{app.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div ref={measureOnAttach} data-start-menu="" className="absolute bottom-7.5 left-0 z-247">
        <div className="min-h-25 w-50 flex flex-row items-stretch">
          <div className="bg-linear-to-b from-(--active-title) to-(--gradient-active-title) w-5.25 min-h-fit flex flex-col justify-end pb-4 shadow-(--shadow-raised)">
            <span className="text-(--title-text) -rotate-90 origin-center whitespace-nowrap text-xs">
              @murasaki-io/react98
            </span>
          </div>

          <Menu className="flex-1" maxHeight={maxHeight}>
            <MenuItem>
              <StartIcon src={ICON.windowsUpdate} large={bigTop} />
              Windows Update
            </MenuItem>
            <MenuSeparator />
            <MenuSub>
              <MenuSubTrigger>
                <StartIcon src={ICON.programs} large={bigTop} />
                Programs
              </MenuSubTrigger>
              <MenuSubContent data-start-menu="" boundaryRef={screenRef}>
                <MenuSub>
                  <MenuSubTrigger>
                    <StartIcon src={ICON.accessories} />
                    Accessories
                  </MenuSubTrigger>
                  <MenuSubContent data-start-menu="" boundaryRef={screenRef}>
                    {ACCESSORIES.map(app => (
                      <MenuItem key={app.appId} onClick={() => launch(app.appId)} onPointerEnter={() => preloadApp(app.appId)} onFocus={() => preloadApp(app.appId)}>
                        <StartIcon src={app.icon} />
                        {app.label}
                      </MenuItem>
                    ))}
                    <MenuItem disabled>
                      <StartIcon src={ICON.calculator} />
                      Calculator
                    </MenuItem>
                    <MenuItem disabled>
                      <StartIcon src={ICON.paint} />
                      Paint
                    </MenuItem>
                    <MenuSeparator />
                    <MenuItem disabled>
                      <StartIcon src={ICON.notepad} />
                      Accessibility
                    </MenuItem>
                  </MenuSubContent>
                </MenuSub>
                <MenuSeparator />
                {PROGRAMS.map(app => (
                  <MenuItem key={app.appId} onClick={() => launch(app.appId)} onPointerEnter={() => preloadApp(app.appId)} onFocus={() => preloadApp(app.appId)}>
                    <StartIcon src={app.icon} />
                    {app.label}
                  </MenuItem>
                ))}
              </MenuSubContent>
            </MenuSub>
            <MenuSub>
              <MenuSubTrigger>
                <StartIcon src={ICON.documents} large={bigTop} />
                Documents
              </MenuSubTrigger>
              <MenuSubContent data-start-menu="" boundaryRef={screenRef}>
                {DOCUMENTS.map(app => (
                  <MenuItem key={app.appId} onClick={() => launch(app.appId)} onPointerEnter={() => preloadApp(app.appId)} onFocus={() => preloadApp(app.appId)}>
                    <StartIcon src={app.icon} />
                    {app.label}
                  </MenuItem>
                ))}
              </MenuSubContent>
            </MenuSub>
            <MenuSub>
              <MenuSubTrigger>
                <StartIcon src={ICON.settings} large={bigTop} />
                Settings
              </MenuSubTrigger>
              <MenuSubContent data-start-menu="" boundaryRef={screenRef}>
                {SETTINGS.map(app => (
                  <MenuItem key={app.appId} onClick={() => launch(app.appId)} onPointerEnter={() => preloadApp(app.appId)} onFocus={() => preloadApp(app.appId)}>
                    <StartIcon src={app.icon} />
                    {app.label}
                  </MenuItem>
                ))}
                <MenuItem disabled>
                  <StartIcon src={ICON.printers} />
                  Printers
                </MenuItem>
              </MenuSubContent>
            </MenuSub>
            <MenuSub>
              <MenuSubTrigger>
                <StartIcon src={ICON.find} large={bigTop} />
                Find
              </MenuSubTrigger>
              <MenuSubContent data-start-menu="" boundaryRef={screenRef}>
                <MenuItem disabled>
                  <StartIcon src={ICON.findFiles} />
                  Files or Folders…
                </MenuItem>
                <MenuItem disabled>
                  <StartIcon src={ICON.findComputer} />
                  Computer…
                </MenuItem>
                <MenuItem disabled>
                  <StartIcon src={ICON.findWeb} />
                  On the Internet…
                </MenuItem>
              </MenuSubContent>
            </MenuSub>
            <MenuItem disabled>
              <StartIcon src={ICON.help} large={bigTop} />
              Help
            </MenuItem>
            <MenuItem disabled>
              <StartIcon src={ICON.run} large={bigTop} />
              Run…
            </MenuItem>
            <MenuSeparator />
            <MenuItem disabled>
              <StartIcon src={ICON.logOff} large={bigTop} />
              Log Off Guest…
            </MenuItem>
            <MenuItem disabled>
              <StartIcon src={ICON.shutDown} large={bigTop} />
              Shut Down…
            </MenuItem>
          </Menu>
        </div>
      </div>
    </>
  )
}
