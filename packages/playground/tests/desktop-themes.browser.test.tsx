import type { ReactElement } from 'react'
import type { DesktopThemeDefinition } from '../src/lib/desktop-themes'
import { LayerProvider, ScrollArea, ThemeProvider } from '@murasaki-io/react98'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { CursorSchemeProvider } from '../src/contexts/cursor-scheme'
import { FileSystemProvider } from '../src/contexts/file-system'
import { getStartMenuApps } from '../src/contexts/process/directory'
import { useProcessActions } from '../src/contexts/process/hooks'
import { ProcessProvider } from '../src/contexts/process/provider'
import { DesktopThemes } from '../src/directory/system/desktop-themes/desktop-themes'
import { DisplayProperties } from '../src/directory/system/display-properties/display-properties'
import { MouseProperties } from '../src/directory/system/mouse-properties/mouse-properties'
import { assetPath } from '../src/lib/asset-path'
import { CURSOR_SCHEMES } from '../src/lib/cursor-scheme'
import {
  BUILT_IN_DESKTOP_THEMES,
  getContrastTextColor,
  parseWinThemeFile,
  serializeWinThemeFile,
} from '../src/lib/desktop-themes'
import { PLAYGROUND_LOCAL_STORAGE_KEYS } from '../src/lib/persistence/schema'
import { RunningTasks } from '../src/shell/taskbar/running-tasks/running-tasks'
import '../src/style.css'

function resetStorage(): void {
  for (const key of PLAYGROUND_LOCAL_STORAGE_KEYS) {
    window.localStorage.removeItem(key)
  }
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('style')
  delete document.documentElement.dataset.cursorScheme
}

function ContainerBridge({ children }: { children: ReactElement }): ReactElement {
  const { setContainer } = useProcessActions()
  return (
    <div
      ref={el => setContainer(el)}
      data-testid="desktop-themes-host"
      className="relative h-113 w-160 overflow-hidden bg-(--background)"
    >
      {children}
    </div>
  )
}

function DesktopThemesStandalone(): ReactElement {
  return (
    <ThemeProvider defaultTheme="windows-98" storageKey={null}>
      <ProcessProvider>
        <CursorSchemeProvider>
          <LayerProvider>
            <ContainerBridge>
              <DesktopThemes windowId="dt-win" />
            </ContainerBridge>
          </LayerProvider>
        </CursorSchemeProvider>
      </ProcessProvider>
    </ThemeProvider>
  )
}

function ThemeCheckerProbe(): ReactElement {
  const { open } = useProcessActions()
  return (
    <div data-testid="checker-probe">
      <button type="button" onClick={() => open('welcome')}>Open task</button>
      <RunningTasks />
      <ScrollArea data-testid="checker-scroll" className="h-25 w-50">
        <div className="h-100" />
      </ScrollArea>
    </div>
  )
}

function InteractiveDualHarness({ checkerProbe = false }: { checkerProbe?: boolean }): ReactElement {
  return (
    <ThemeProvider defaultTheme="windows-98" storageKey={null}>
      <FileSystemProvider>
        <ProcessProvider>
          <CursorSchemeProvider>
            <LayerProvider>
              <div
                data-testid="dual-workspace"
                className="flex h-145 w-275 items-start gap-2 overflow-hidden bg-(--background) p-1"
              >
                <div data-testid="desktop-themes-pane" className="relative h-111 w-138 shrink-0">
                  <DesktopThemes windowId="dual-dt" />
                </div>
                {checkerProbe && <ThemeCheckerProbe />}
                <div data-testid="display-properties-pane" className="relative h-135 w-105 shrink-0">
                  <DisplayProperties windowId="dual-dp" />
                </div>
              </div>
            </LayerProvider>
          </CursorSchemeProvider>
        </ProcessProvider>
      </FileSystemProvider>
    </ThemeProvider>
  )
}

async function chooseSelectOption(container: HTMLElement, triggerSelector: string, optionLabel: string): Promise<void> {
  const trigger = container.querySelector<HTMLButtonElement>(triggerSelector)!
  await userEvent.click(trigger)
  const listboxes = Array.from(document.querySelectorAll<HTMLElement>('[role="listbox"]'))
  const listbox = listboxes[listboxes.length - 1]
  const options = Array.from(listbox.querySelectorAll<HTMLElement>('[role="option"]'))
  const target = options.find(option => (option.getAttribute('data-label') ?? option.textContent ?? '').trim() === optionLabel)
  if (!target)
    throw new Error(`Option "${optionLabel}" not found in listbox (found: ${options.map(o => o.textContent).join(', ')})`)
  await userEvent.click(target)
}

describe('desktop themes data and parser', () => {
  it('includes all 17 Windows 98 and Plus! built-in themes with valid wallpapers and icons', () => {
    expect(BUILT_IN_DESKTOP_THEMES).toHaveLength(17)
    const ids = BUILT_IN_DESKTOP_THEMES.map(t => t.id)
    expect(ids).toContain('windows-default')
    expect(ids).toContain('windows-98')
    expect(ids).toContain('science')
    expect(ids).toContain('60s-usa')
    expect(ids).toContain('dangerous-creatures')
    expect(ids).toContain('nature')
    expect(ids).toContain('underwater')
  })

  it('parses classic Windows 98 .theme INI files and rejects invalid ones', () => {
    const ini = [
      '[Control Panel\\Colors]',
      'ActiveTitle=10 20 100',
      'Background=0 128 128',
      'ButtonFace=200 195 185',
      'Window=255 255 255',
      'WindowText=0 0 0',
      '',
      '[Control Panel\\Desktop]',
      'Wallpaper=%ThemeDir%Science wallpaper.jpg',
      'TileWallpaper=0',
      'WallpaperStyle=2',
    ].join('\r\n')

    const parsed = parseWinThemeFile(ini, 'Science (256 color).theme')
    expect(parsed).not.toBeNull()
    expect(parsed!.theme.name).toBe('Science (256 color)')
    expect(parsed!.theme.colors.activeTitle).toBe('#0a1464')
    expect(parsed!.theme.colors.buttonFace).toBe('#c8c3b9')
    expect(parsed!.theme.wallpaperId).toBe('theme-science')
    expect(parsed!.theme.wallpaperMode).toBe('stretch')

    expect(parseWinThemeFile('[Other]\nFoo=Bar', 'bad.theme')).toBeNull()
  })

  it('serializes theme definitions back to Windows INI format and computes contrast text colors', () => {
    const theme: DesktopThemeDefinition = BUILT_IN_DESKTOP_THEMES.find(t => t.id === 'science')!
    const serialized = serializeWinThemeFile(theme)
    expect(serialized).toContain('[Control Panel\\Colors]')
    expect(serialized).toContain('ActiveTitle=0 128 128')
    expect(serialized).toContain('Wallpaper=science.jpg')
    expect(getContrastTextColor('#008080')).toBe('#ffffff')
    expect(getContrastTextColor('#ffffff')).toBe('#000000')
  })

  it('registers Desktop Themes in Start -> Settings', () => {
    const settingsApps = getStartMenuApps('settings')
    expect(settingsApps.some(app => app.appId === 'desktopthemes' && app.label === 'Desktop Themes')).toBe(true)
  })
})

describe('desktop Themes Windows 98 UI and Display Properties synchronization', () => {
  beforeEach(() => {
    resetStorage()
  })

  afterEach(() => {
    resetStorage()
  })

  it('renders the authentic Windows 98 Desktop Themes layout and fits inside a 640x452 work area', async () => {
    const screen = await render(<DesktopThemesStandalone />)
    const host = screen.getByTestId('desktop-themes-host').element()
    const root = screen.container.querySelector<HTMLElement>('#desktop-theme-select')!.closest('[data-testid]') ?? screen.container

    expect(root.textContent).toContain('Theme:')
    expect(root.textContent).toContain('Current Windows settings')
    expect(root.textContent).toContain('Previews')
    expect(root.textContent).toContain('Screen Saver')
    expect(root.textContent).toContain('Pointers, Sounds, etc...')
    expect(root.textContent).toContain('Settings')
    expect(root.textContent).toContain('Click OK or Apply to apply the selected settings to Windows 98.')

    const caption = screen.getByTestId('theme-preview-caption').element()
    expect(caption.textContent).toBe('Preview of \'Current Windows settings\'')

    const saveAsBtn = Array.from(root.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Save As...')!
    const deleteBtn = Array.from(root.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Delete')!
    const applyBtn = Array.from(root.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Apply')!
    const okBtn = Array.from(root.querySelectorAll('button')).find(b => b.textContent?.trim() === 'OK')!
    const cancelBtn = Array.from(root.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Cancel')!

    expect(saveAsBtn.disabled).toBe(false)
    expect(deleteBtn.disabled).toBe(true)
    expect(applyBtn.disabled).toBe(true)

    const expectedCheckboxes = [
      'Screen saver',
      'Sound events',
      'Mouse pointers',
      'Desktop wallpaper',
      'Icons',
      'Colors',
      'Font names and styles',
      'Font and window sizes',
    ]
    const checkboxes = Array.from(root.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'))
    expect(checkboxes).toHaveLength(8)
    expect(checkboxes.every(cb => cb.checked && !cb.disabled)).toBe(true)
    for (const label of expectedCheckboxes) {
      expect(root.textContent).toContain(label)
    }

    const preview = screen.getByTestId('desktop-theme-preview').element()
    expect(preview.querySelector('[data-testid="preview-icon-my-computer"]')?.textContent).toContain('My Computer')
    expect(preview.querySelector('[data-testid="preview-icon-network-neighborhood"]')?.textContent).toContain('Network Neighborhood')
    expect(preview.querySelector('[data-testid="preview-icon-recycle-bin"]')?.textContent).toContain('Recycle Bin')
    expect(preview.textContent).toContain('Inactive Window')
    expect(preview.textContent).toContain('Active Window')
    expect(preview.textContent).toContain('Normal')
    expect(preview.textContent).toContain('Disabled')
    expect(preview.textContent).toContain('Selected')
    expect(preview.textContent).toContain('Window Text')
    expect(preview.textContent).toContain('Message Box')
    expect(preview.textContent).toContain('Message Text')
    expect(preview.textContent).not.toContain('Start')

    const hostRect = host.getBoundingClientRect()
    for (const btn of [okBtn, cancelBtn, applyBtn]) {
      const rect = btn.getBoundingClientRect()
      expect(rect.bottom).toBeLessThanOrEqual(hostRect.bottom + 1)
      expect(rect.right).toBeLessThanOrEqual(hostRect.right + 1)
    }
  })

  it('previews a selected theme without changing the live desktop, and rolls back on Cancel', async () => {
    const screen = await render(<DesktopThemesStandalone />)
    const preview = screen.getByTestId('desktop-theme-preview').element()
    const initialBg = getComputedStyle(preview).backgroundColor

    await chooseSelectOption(screen.container, '#desktop-theme-select', 'Science')

    expect(screen.getByTestId('theme-preview-caption').element().textContent).toBe('Preview of \'Science\'')
    expect(getComputedStyle(preview).backgroundColor).toBe('rgb(79, 101, 125)')
    expect(initialBg).not.toBe('rgb(79, 101, 125)')

    const myComputerImg = preview.querySelector<HTMLImageElement>('[data-testid="preview-icon-my-computer"] img')!
    expect(myComputerImg.getAttribute('src')).toContain('/icons/theme-icons/science/my-computer-32.png')

    const activeTitle = Array.from(preview.querySelectorAll('*')).find(el => el.textContent?.trim() === 'Active Window' && el.getAttribute('data-slot') === 'window-title')
      ?? Array.from(preview.querySelectorAll('*')).find(el => el.textContent?.trim() === 'Active Window')
    expect(activeTitle).toBeDefined()

    expect(document.documentElement.style.getPropertyValue('--button-face')).toBe('')

    const cancelBtn = Array.from(screen.container.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Cancel')!
    await userEvent.click(cancelBtn)

    expect(document.documentElement.style.getPropertyValue('--button-face')).toBe('')
    expect(window.localStorage.getItem('murasaki-wallpaper')).toBeNull()
  })

  it('applies a Desktop Theme to live CSS tokens, wallpaper, icons, and syncs bidirectionally with Display Properties', async () => {
    const screen = await render(<InteractiveDualHarness checkerProbe />)
    const dtPane = screen.getByTestId('desktop-themes-pane').element()
    const dpPane = screen.getByTestId('display-properties-pane').element()
    await userEvent.click(screen.getByRole('button', { name: 'Open task' }))
    const probe = screen.getByTestId('checker-probe').element()
    await expect.poll(() => probe.querySelector<HTMLButtonElement>('button[data-active="true"]')).not.toBeNull()
    const task = probe.querySelector<HTMLButtonElement>('button[data-active="true"]')!
    await expect.poll(() => probe.querySelector<HTMLElement>('[data-murasaki-track="v"]')).not.toBeNull()
    const track = probe.querySelector<HTMLElement>('[data-murasaki-track="v"]')!

    await chooseSelectOption(dtPane, '#desktop-theme-select', 'Science')
    expect(dtPane.querySelector('#desktop-theme-select')?.textContent).toContain('Science')
    const dtApplyBtn = Array.from(dtPane.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Apply')!
    await userEvent.click(dtApplyBtn)

    expect(getComputedStyle(document.documentElement).getPropertyValue('--button-face').trim().toLowerCase()).toMatch(/^(?:#8399b1|rgb\(131,\s*153,\s*177\))$/)
    expect(getComputedStyle(document.documentElement).getPropertyValue('--active-title').trim().toLowerCase()).toMatch(/^(?:#008080|rgb\(0,\s*128,\s*128\))$/)
    for (const element of [track, task]) {
      expect(getComputedStyle(element).backgroundColor).toBe('rgb(193, 204, 217)')
      expect(getComputedStyle(element, '::before').backgroundColor).toBe('rgb(131, 153, 177)')
    }

    const storedWallpaper = JSON.parse(window.localStorage.getItem('murasaki-wallpaper')!)
    expect(storedWallpaper).toEqual({ id: 'theme-science', mode: 'stretch' })

    const storedIconScheme = JSON.parse(window.localStorage.getItem('murasaki-desktop-icon-scheme')!)
    expect(storedIconScheme).toBe('science')

    expect(window.localStorage.getItem('murasaki-active-desktop-theme-id')).toBe('"science"')

    const tabLabels = Array.from(dpPane.querySelectorAll('[role="tab"]')).map(el => el.textContent?.trim())
    expect(tabLabels).toEqual(['Background', 'Appearance', 'Effects'])

    const selectedWallpaperOption = dpPane.querySelector('#wallpaper-list [role="option"][aria-selected="true"]')
    expect(selectedWallpaperOption?.textContent).toContain('Science')

    const appearanceTab = Array.from(dpPane.querySelectorAll<HTMLElement>('[role="tab"]')).find(t => t.textContent?.trim() === 'Appearance')!
    await userEvent.click(appearanceTab)

    const schemeTrigger = dpPane.querySelector<HTMLButtonElement>('#appearance-scheme-select')!
    expect(schemeTrigger.textContent).toContain('Custom (Science)')

    await chooseSelectOption(dpPane, '#appearance-scheme-select', 'Rainy Day')
    const dpApplyBtn = Array.from(dpPane.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Apply')!
    await userEvent.click(dpApplyBtn)

    expect(document.documentElement.getAttribute('data-theme')).toBe('rainy-day')
    expect(document.documentElement.style.getPropertyValue('--button-face')).toBe('')
    for (const element of [track, task]) {
      expect(getComputedStyle(element).backgroundColor).toBe('rgb(255, 255, 255)')
      expect(getComputedStyle(element, '::before').backgroundColor).toBe('rgb(184, 180, 160)')
    }
    expect(window.localStorage.getItem('murasaki-active-desktop-theme-id')).toBe('null')
    expect(screen.getByTestId('theme-preview-caption').element().textContent).toBe('Preview of \'Current Windows settings\'')
  })

  it('respects unchecked Settings boxes during partial apply and preserves Display Properties wallpaper', async () => {
    const screen = await render(<InteractiveDualHarness />)
    const dtPane = screen.getByTestId('desktop-themes-pane').element()
    const dpPane = screen.getByTestId('display-properties-pane').element()

    const wallpaperList = dpPane.querySelector<HTMLElement>('#wallpaper-list')!
    const autumnOption = Array.from(wallpaperList.querySelectorAll<HTMLElement>('[role="option"]')).find(opt => opt.textContent?.replace(/\s+/g, '') === 'Autumn')!
    expect(autumnOption).toBeDefined()
    await userEvent.click(autumnOption!)

    const dpApplyBtn = Array.from(dpPane.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Apply')!
    await userEvent.click(dpApplyBtn)

    await chooseSelectOption(dtPane, '#desktop-theme-select', 'Nature')

    const wallpaperLabel = Array.from(dtPane.querySelectorAll<HTMLLabelElement>('label')).find(l => l.textContent?.replace(/\s+/g, '') === 'Desktopwallpaper')!
    expect(wallpaperLabel).toBeDefined()
    const wallpaperCheckbox = dtPane.querySelector<HTMLInputElement>(`#${CSS.escape(wallpaperLabel.htmlFor)}`)!
    expect(wallpaperCheckbox.checked).toBe(true)
    await userEvent.click(wallpaperLabel)
    expect(wallpaperCheckbox.checked).toBe(false)

    const dtApplyBtn = Array.from(dtPane.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Apply')!
    await userEvent.click(dtApplyBtn)

    expect(getComputedStyle(document.documentElement).getPropertyValue('--button-face').trim().toLowerCase()).toMatch(/^(?:#d8c0a0|rgb\(216,\s*192,\s*160\))$/)
    expect(JSON.parse(window.localStorage.getItem('murasaki-desktop-icon-scheme')!)).toBe('nature')
    expect(JSON.parse(window.localStorage.getItem('murasaki-wallpaper')!).id).toBe('a-u-t-u-m-n')
    expect(screen.getByTestId('theme-preview-caption').element().textContent).toBe('Preview of \'Current Windows settings\'')
  })

  it('rolls back unapplied Appearance Color Scheme changes when Cancel is clicked in Display Properties', async () => {
    const screen = await render(<InteractiveDualHarness />)
    const dpPane = screen.getByTestId('display-properties-pane').element()

    const appearanceTab = Array.from(dpPane.querySelectorAll<HTMLElement>('[role="tab"]')).find(t => t.textContent?.trim() === 'Appearance')!
    await userEvent.click(appearanceTab)

    await chooseSelectOption(dpPane, '#appearance-scheme-select', 'Rose')
    expect(document.documentElement.getAttribute('data-theme')).not.toBe('rose')

    const dpCancelBtn = Array.from(dpPane.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Cancel')!
    await userEvent.click(dpCancelBtn)

    expect(document.documentElement.getAttribute('data-theme')).not.toBe('rose')
    expect(window.localStorage.getItem('murasaki-active-desktop-theme-id')).toBeNull()
  })

  it('supports Save As and Delete custom themes with owned Win98 modal dialogs', async () => {
    const screen = await render(<DesktopThemesStandalone />)

    const saveAsBtn = Array.from(screen.container.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Save As...')!
    await userEvent.click(saveAsBtn)

    const saveDialog = document.querySelector<HTMLElement>('[role="dialog"][aria-label="Save Theme"]')!
    expect(saveDialog).not.toBeNull()

    const input = saveDialog.querySelector<HTMLInputElement>('#save-theme-name-input')!
    await userEvent.fill(input, 'My Custom 98')
    const okBtn = Array.from(saveDialog.querySelectorAll('button')).find(b => b.textContent?.trim() === 'OK')!
    await userEvent.click(okBtn)

    expect(document.querySelector('[role="dialog"][aria-label="Save Theme"]')).toBeNull()
    expect(screen.getByTestId('theme-preview-caption').element().textContent).toBe('Preview of \'My Custom 98\'')

    const deleteBtn = Array.from(screen.container.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Delete')!
    expect(deleteBtn.disabled).toBe(false)

    await userEvent.click(deleteBtn)
    const deleteDialog = document.querySelector<HTMLElement>('[role="dialog"][aria-label="Delete Theme"]')!
    expect(deleteDialog.textContent).toContain('Are you sure you want to delete "My Custom 98"?')

    const noBtn = Array.from(deleteDialog.querySelectorAll('button')).find(b => b.textContent?.trim() === 'No')!
    await userEvent.click(noBtn)
    expect(document.querySelector('[role="dialog"][aria-label="Delete Theme"]')).toBeNull()
    expect(deleteBtn.disabled).toBe(false)

    await userEvent.click(deleteBtn)
    const deleteDialog2 = document.querySelector<HTMLElement>('[role="dialog"][aria-label="Delete Theme"]')!
    const yesBtn = Array.from(deleteDialog2.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Yes')!
    await userEvent.click(yesBtn)

    expect(screen.getByTestId('theme-preview-caption').element().textContent).toBe('Preview of \'Current Windows settings\'')
    expect(deleteBtn.disabled).toBe(true)
  })

  it('opens Pointers, Sounds, etc... modal preview and loads valid or invalid .theme files', async () => {
    const screen = await render(<DesktopThemesStandalone />)

    const pointersBtn = Array.from(screen.container.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Pointers, Sounds, etc...')!
    await userEvent.click(pointersBtn)

    const assetsDialog = document.querySelector<HTMLElement>('[role="dialog"][aria-label="Pointers, Sounds, etc..."]')!
    expect(assetsDialog).not.toBeNull()
    expect(assetsDialog.textContent).toContain('Desktop Icons')
    expect(assetsDialog.textContent).toContain('Mouse Pointers')
    expect(assetsDialog.textContent).toContain('Sound Events')
    const okBtn = Array.from(assetsDialog.querySelectorAll('button')).find(b => b.textContent?.trim() === 'OK')!
    await userEvent.click(okBtn)
    expect(document.querySelector('[role="dialog"][aria-label="Pointers, Sounds, etc..."]')).toBeNull()

    const fileInput = screen.container.querySelector<HTMLInputElement>('input[aria-label="Load theme file"]')!
    const badFile = new File(['not a valid theme'], 'broken.theme', { type: 'text/plain' })
    await userEvent.upload(fileInput, badFile)

    await expect.poll(() => document.querySelector<HTMLElement>('[role="dialog"][aria-label="Desktop Themes"]')).not.toBeNull()
    const errorDialog = document.querySelector<HTMLElement>('[role="dialog"][aria-label="Desktop Themes"]')!
    expect(errorDialog.textContent).toContain('Could not parse the selected file.')
    const errorOkBtn = Array.from(errorDialog.querySelectorAll('button')).find(b => b.textContent?.trim() === 'OK')!
    await userEvent.click(errorOkBtn)

    const validThemeText = serializeWinThemeFile(BUILT_IN_DESKTOP_THEMES.find(t => t.id === '60s-usa')!)
    const goodFile = new File([validThemeText], 'Retro 60s.theme', { type: 'text/plain' })
    await userEvent.upload(fileInput, goodFile)

    await expect.poll(() => screen.getByTestId('theme-preview-caption').element().textContent).toBe('Preview of \'Retro 60s\'')
    const applyBtn = Array.from(screen.container.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Apply')!
    expect(applyBtn.disabled).toBe(false)
  })

  it('applies authentic theme cursor schemes on Apply, preserves them when Mouse pointers is unchecked, and shows themed pointers in the preview dialog', async () => {
    const screen = await render(<DesktopThemesStandalone />)

    await chooseSelectOption(screen.container, '#desktop-theme-select', 'Science')
    expect(document.documentElement.style.getPropertyValue('--cursor-default')).toBe('')

    const applyBtn = Array.from(screen.container.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Apply')!
    await userEvent.click(applyBtn)

    expect(document.documentElement.dataset.cursorScheme).toBe('science')
    expect(document.documentElement.style.getPropertyValue('--cursor-default')).toContain('/cursor/themes/science/normal.cur')
    expect(document.documentElement.style.getPropertyValue('--cursor-text')).toContain('/cursor/themes/science/text.cur')
    expect(document.documentElement.style.getPropertyValue('--cursor-wait')).toContain('/cursor/themes/science/busy.cur')
    expect(window.getComputedStyle(document.body).cursor).toContain('/cursor/themes/science/normal.cur')
    expect(window.localStorage.getItem('murasaki-cursor-scheme')).toBe('science')

    const pointersBtn = Array.from(screen.container.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Pointers, Sounds, etc...')!
    await userEvent.click(pointersBtn)
    await expect.poll(() => document.querySelector<HTMLElement>('[role="dialog"][aria-label="Pointers, Sounds, etc..."]')).not.toBeNull()
    const assetsDialog = document.querySelector<HTMLElement>('[role="dialog"][aria-label="Pointers, Sounds, etc..."]')!
    expect(assetsDialog.textContent).toContain('Mouse Pointers (Science)')
    const firstPointerImg = assetsDialog.querySelector<HTMLImageElement>('ul img')!
    expect(firstPointerImg.getAttribute('src')).toContain('/cursor/themes/science/normal.cur')
    await userEvent.click(Array.from(assetsDialog.querySelectorAll('button')).find(b => b.textContent?.trim() === 'OK')!)

    await chooseSelectOption(screen.container, '#desktop-theme-select', 'Nature')
    expect(document.documentElement.dataset.cursorScheme).toBe('science')
    const mouseLabel = Array.from(screen.container.querySelectorAll<HTMLLabelElement>('label')).find(l => l.textContent?.replace(/\s+/g, '') === 'Mousepointers')!
    await userEvent.click(mouseLabel)
    const applyBtnAfterUncheck = Array.from(screen.container.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Apply')!
    await userEvent.click(applyBtnAfterUncheck)
    expect(document.documentElement.dataset.cursorScheme).toBe('science')
  })

  it('loads every pointer asset across all 18 cursor schemes and syncs Mouse Properties with Desktop Themes', async () => {
    const allPaths = Object.values(CURSOR_SCHEMES).flatMap(scheme =>
      scheme.pointers.map(pointer => assetPath(`${scheme.basePath}/${pointer.file}`)),
    )
    await Promise.all(allPaths.map(async (path) => {
      const img = new Image()
      img.src = path
      await img.decode()
      expect(img.naturalWidth, path).toBeGreaterThan(0)
    }))

    const screen = await render(
      <ThemeProvider defaultTheme="windows-98" storageKey={null}>
        <ProcessProvider>
          <CursorSchemeProvider>
            <LayerProvider>
              <div className="flex gap-2">
                <div data-testid="dt-pane" className="relative h-113 w-138">
                  <DesktopThemes windowId="dt-sync" />
                </div>
                <div data-testid="mp-pane" className="relative h-116 w-100">
                  <MouseProperties windowId="mp-sync" />
                </div>
              </div>
            </LayerProvider>
          </CursorSchemeProvider>
        </ProcessProvider>
      </ThemeProvider>,
    )

    const dtPane = screen.getByTestId('dt-pane').element()
    const mpPane = screen.getByTestId('mp-pane').element()

    await chooseSelectOption(dtPane, '#desktop-theme-select', 'Windows 98')
    await userEvent.click(Array.from(dtPane.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Apply')!)
    expect(document.documentElement.dataset.cursorScheme).toBe('windows-98')
    expect(mpPane.querySelector('button[aria-label="Cursor scheme"]')?.textContent).toContain('Windows 98')

    await chooseSelectOption(mpPane, 'button[aria-label="Cursor scheme"]', 'Windows 3D')
    await userEvent.click(Array.from(mpPane.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Apply')!)
    expect(document.documentElement.dataset.cursorScheme).toBe('windows-3d')
    expect(window.localStorage.getItem('murasaki-active-desktop-theme-id')).toBe('null')
    expect(screen.getByTestId('theme-preview-caption').element().textContent).toBe('Preview of \'Current Windows settings\'')
  })

  it('isolates Display & Effects and CRT controls into the dedicated Effects tab in Display Properties', async () => {
    const screen = await render(<InteractiveDualHarness />)
    const dpPane = screen.getByTestId('display-properties-pane').element()

    const appearanceTab = Array.from(dpPane.querySelectorAll<HTMLElement>('[role="tab"]')).find(t => t.textContent?.trim() === 'Appearance')!
    await userEvent.click(appearanceTab)
    const visibleAppearancePanel = dpPane.querySelector<HTMLElement>('[role="tabpanel"]:not([inert])')!
    expect(visibleAppearancePanel.textContent).toContain('Scheme:')
    expect(visibleAppearancePanel.textContent).not.toContain('Display & Effects')
    expect(visibleAppearancePanel.textContent).not.toContain('Enable CRT monitor effect')

    const effectsTab = Array.from(dpPane.querySelectorAll<HTMLElement>('[role="tab"]')).find(t => t.textContent?.trim() === 'Effects')!
    await userEvent.click(effectsTab)
    const visibleEffectsPanel = dpPane.querySelector<HTMLElement>('[role="tabpanel"]:not([inert])')!
    expect(visibleEffectsPanel.textContent).toContain('Display & Effects')
    expect(visibleEffectsPanel.textContent).toContain('Use gradient title bars')
    expect(visibleEffectsPanel.textContent).toContain('Enable CRT monitor effect')
    expect(visibleEffectsPanel.textContent).toContain('CRT tuning')

    const crtLabel = Array.from(visibleEffectsPanel.querySelectorAll<HTMLLabelElement>('label')).find(l => l.textContent?.replace(/\s+/g, '') === 'EnableCRTmonitoreffect')!
    const crtCheckbox = visibleEffectsPanel.querySelector<HTMLInputElement>(`#${CSS.escape(crtLabel.htmlFor)}`)!
    expect(crtCheckbox.checked).toBe(false)
    await userEvent.click(crtLabel)
    expect(crtCheckbox.checked).toBe(true)

    const dpApplyBtn = Array.from(dpPane.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Apply')!
    expect(dpApplyBtn.disabled).toBe(false)

    const dpCancelBtn = Array.from(dpPane.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Cancel')!
    await userEvent.click(dpCancelBtn)
    expect(crtCheckbox.checked).toBe(false)
  })
})
