import type { ThemeId } from '@murasaki-io/react98'
import type { DesktopIconAssets } from '../../../lib/desktop-themes'
import type { AppearanceSelection } from './form-state'
import {
  GroupBox,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  themeIds,
  themeLabels,
} from '@murasaki-io/react98'
import { assetPath } from '../../../lib/asset-path'
import { getAppearanceSchemeColors } from '../../../lib/desktop-themes'
import { ThemeWindowPreview } from '../../shared/theme-window-preview'
import { ScrollableTabPanel } from './scrollable-tab-panel'

const CUSTOM_SCHEME_VALUE = '__custom_theme__'

const SORTED_SCHEME_IDS: readonly ThemeId[] = [...themeIds].sort((a, b) =>
  themeLabels[a].localeCompare(themeLabels[b]),
)

interface AppearanceTabProps {
  selectedAppearance: AppearanceSelection
  onSelectedAppearanceChange: (value: AppearanceSelection) => void
  currentGradientEnabled: boolean
  desktopIconAssets: DesktopIconAssets
}

export function AppearanceTab({
  selectedAppearance,
  onSelectedAppearanceChange,
  currentGradientEnabled,
  desktopIconAssets,
}: AppearanceTabProps): React.ReactElement {
  const previewColors = selectedAppearance.kind === 'custom'
    ? selectedAppearance.colors
    : getAppearanceSchemeColors(selectedAppearance.themeId)

  const selectValue = selectedAppearance.kind === 'custom'
    ? CUSTOM_SCHEME_VALUE
    : selectedAppearance.themeId

  const handleSchemeChange = (value: string): void => {
    if (value === CUSTOM_SCHEME_VALUE) {
      if (selectedAppearance.kind === 'custom')
        return
      return
    }
    onSelectedAppearanceChange({ kind: 'built-in', themeId: value as ThemeId })
  }

  return (
    <ScrollableTabPanel value="appearance" className="gap-2.5 px-1 py-1">
      <div
        data-testid="appearance-preview-box"
        className="relative h-44 shrink-0 overflow-hidden bg-(--background) shadow-(--shadow-border-field)"
        style={selectedAppearance.kind === 'custom'
          ? { backgroundColor: selectedAppearance.colors.background }
          : undefined}
      >
        <div
          className="pointer-events-none absolute top-2 left-2 z-1 flex w-14 flex-col items-center gap-0.5 text-center leading-[1.15]"
          style={{ color: previewColors.desktopText }}
        >
          <img
            src={assetPath(desktopIconAssets.recycleBinEmpty.lg)}
            alt=""
            className="size-7 shrink-0 pixelated"
            draggable={false}
          />
          <span>Recycle Bin</span>
        </div>

        {selectedAppearance.kind === 'custom'
          ? (
              <ThemeWindowPreview
                colors={selectedAppearance.colors}
                gradientTitlebar={currentGradientEnabled}
                compact
              />
            )
          : (
              <ThemeWindowPreview
                themeId={selectedAppearance.themeId}
                gradientTitlebar={currentGradientEnabled}
                compact
              />
            )}
      </div>

      <GroupBox label="Appearance" className="px-2.5 pb-2.5 pt-2.5">
        <div className="flex items-center gap-2">
          <label htmlFor="appearance-scheme-select" className="shrink-0 text-(--button-text)">
            <u>S</u>
            cheme:
          </label>
          <Select
            name="appearance-scheme"
            value={selectValue}
            onValueChange={handleSchemeChange}
          >
            <SelectTrigger id="appearance-scheme-select" className="min-w-0 flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {selectedAppearance.kind === 'custom' && (
                <SelectItem value={CUSTOM_SCHEME_VALUE}>
                  {`Custom (${selectedAppearance.label})`}
                </SelectItem>
              )}
              {SORTED_SCHEME_IDS.map(id => (
                <SelectItem key={id} value={id}>
                  {themeLabels[id]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-(--button-text)">
          <div className="flex items-center gap-1">
            <span>Desktop:</span>
            <span
              aria-label="Desktop color swatch"
              className="inline-block h-3.5 w-6 border border-(--window-frame)"
              style={{ backgroundColor: previewColors.background }}
            />
          </div>
          <div className="flex items-center gap-1">
            <span>Active Title:</span>
            <span
              aria-label="Active title color swatch"
              className="inline-block h-3.5 w-6 border border-(--window-frame)"
              style={{ backgroundColor: previewColors.activeTitle }}
            />
          </div>
          <div className="flex items-center gap-1">
            <span>Button:</span>
            <span
              aria-label="Button color swatch"
              className="inline-block h-3.5 w-6 border border-(--window-frame)"
              style={{ backgroundColor: previewColors.buttonFace }}
            />
          </div>
        </div>
      </GroupBox>
    </ScrollableTabPanel>
  )
}
