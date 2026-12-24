import type { CursorSchemeId } from '../../../lib/cursor-scheme'
import type { DesktopIconAssets, DesktopThemeDefinition } from '../../../lib/desktop-themes'
import { Button, GroupBox, ScrollArea } from '@murasaki-io/react98'
import { assetPath } from '../../../lib/asset-path'
import { CURSOR_SCHEMES, cursorPointerPath } from '../../../lib/cursor-scheme'
import { ICON } from '../../../lib/icons'
import { ModalWindow } from '../../../shell/window/modal-window'

interface ThemeAssetsDialogProps {
  theme: DesktopThemeDefinition
  iconAssets: DesktopIconAssets
  cursorSchemeId: CursorSchemeId
  onClose: () => void
}

export function ThemeAssetsDialog({
  theme,
  iconAssets,
  cursorSchemeId,
  onClose,
}: ThemeAssetsDialogProps): React.ReactElement {
  const cursorScheme = CURSOR_SCHEMES[cursorSchemeId] ?? CURSOR_SCHEMES['windows-standard']

  return (
    <ModalWindow
      title="Pointers, Sounds, etc..."
      icon={(
        <img
          src={assetPath(ICON.themes.sm)}
          alt=""
          className="size-4 shrink-0 pixelated"
          draggable={false}
        />
      )}
      width={404}
      height={392}
      offset={{ left: 72, top: 24 }}
      contentClassName="p-3"
      onClose={onClose}
    >
      <div className="flex h-full min-h-0 flex-col gap-2">
        <GroupBox label="Desktop Icons" className="mb-0 shrink-0 px-2.5 pb-2 pt-2">
          <div className="grid grid-cols-3 gap-2 py-0.5 text-center text-(--button-text)">
            <div className="flex min-w-0 flex-col items-center gap-0.5">
              <img src={assetPath(iconAssets.myComputer.lg)} alt="" className="size-8 pixelated" draggable={false} />
              <span className="leading-tight">My Computer</span>
            </div>
            <div className="flex min-w-0 flex-col items-center gap-0.5">
              <img src={assetPath(iconAssets.networkNeighborhood.lg)} alt="" className="size-8 pixelated" draggable={false} />
              <span className="leading-tight">Network Neighborhood</span>
            </div>
            <div className="flex min-w-0 flex-col items-center gap-0.5">
              <img src={assetPath(iconAssets.recycleBinEmpty.lg)} alt="" className="size-8 pixelated" draggable={false} />
              <span className="leading-tight">Recycle Bin</span>
            </div>
          </div>
        </GroupBox>

        <GroupBox label={`Mouse Pointers (${cursorScheme.name})`} className="mb-0 shrink-0 px-2.5 pb-2 pt-2">
          <div className="h-30 bg-(--window) shadow-(--shadow-border-field)">
            <ScrollArea className="h-full w-full">
              <ul className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-1 p-1.5 text-(--window-text)">
                {cursorScheme.pointers.map(pointer => (
                  <li key={pointer.label} className="flex min-w-0 items-center gap-1.5">
                    <img
                      src={assetPath(cursorPointerPath(cursorScheme, pointer))}
                      alt=""
                      className="size-4 shrink-0 pixelated"
                      draggable={false}
                    />
                    <span className="truncate">{pointer.label}</span>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </div>
        </GroupBox>

        <GroupBox label="Sound Events" className="mb-0 shrink-0 px-2.5 pb-2 pt-2">
          <p className="leading-snug text-(--button-text)">
            {theme.hasSounds
              ? `Theme sound scheme: ${theme.name} (audio preview is not available in this build).`
              : 'No custom sound events are configured for this theme.'}
          </p>
        </GroupBox>

        <div className="mt-auto flex shrink-0 justify-end">
          <Button primary onClick={onClose} className="min-w-18">
            OK
          </Button>
        </div>
      </div>
    </ModalWindow>
  )
}
