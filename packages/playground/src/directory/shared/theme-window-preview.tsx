import type { ThemeId } from '@murasaki-io/react98'
import type { SystemThemeColors } from '../../lib/desktop-themes'
import {
  Button,
  Window,
  WindowButtons,
  WindowCloseButton,
  WindowContent,
  WindowFrame,
  WindowMaximizeButton,
  WindowMinimizeButton,
  WindowTitle,
  WindowTitleBar,
} from '@murasaki-io/react98'
import { systemThemeColorsToStyle } from '../../lib/desktop-themes'

export interface ThemeWindowPreviewProps {
  themeId?: ThemeId
  colors?: SystemThemeColors
  gradientTitlebar?: boolean
  compact?: boolean
  className?: string
}

export function ThemeWindowPreview({
  themeId,
  colors,
  gradientTitlebar = true,
  compact = false,
  className,
}: ThemeWindowPreviewProps): React.ReactElement {
  const inlineStyle = colors
    ? systemThemeColorsToStyle(colors, { gradientTitlebar })
    : undefined
  const gradientOverrideClass = !colors && !gradientTitlebar
    ? '[--gradient-active-title:var(--active-title)] [--gradient-inactive-title:var(--inactive-title)]'
    : ''

  const inactivePos = compact
    ? 'top-1.5 right-1.5 w-45'
    : 'top-36 right-2 w-44'
  const activePos = compact
    ? 'top-8 right-1 w-48'
    : 'top-46 right-1 w-48'
  const messagePos = compact
    ? 'bottom-1.5 left-16.5 w-35'
    : 'bottom-2 left-25 w-37.5'

  return (
    <div
      data-theme={colors
        ? undefined
        : themeId}
      data-testid="theme-window-preview"
      style={inlineStyle}
      className={`pointer-events-none absolute inset-0 select-none${gradientOverrideClass
        ? ` ${gradientOverrideClass}`
        : ''}${className
        ? ` ${className}`
        : ''}`}
    >
      <Window active={false} positioning="absolute" maximizable={false}>
        <WindowFrame className={`${inactivePos} min-w-0! min-h-0!`}>
          <WindowTitleBar>
            <WindowTitle>Inactive Window</WindowTitle>
            <WindowButtons>
              <WindowMinimizeButton tabIndex={-1} />
              <WindowMaximizeButton tabIndex={-1} />
              <WindowCloseButton tabIndex={-1} />
            </WindowButtons>
          </WindowTitleBar>
          <WindowContent className="p-0.5">
            <div className="h-10 bg-(--window) shadow-(--shadow-border-field)" />
          </WindowContent>
        </WindowFrame>
      </Window>

      <Window active positioning="absolute" maximizable={false}>
        <WindowFrame className={`${activePos} min-w-0! min-h-0!`}>
          <WindowTitleBar>
            <WindowTitle>Active Window</WindowTitle>
            <WindowButtons>
              <WindowMinimizeButton tabIndex={-1} />
              <WindowMaximizeButton tabIndex={-1} />
              <WindowCloseButton tabIndex={-1} />
            </WindowButtons>
          </WindowTitleBar>

          <div className="flex h-4 items-center gap-0 bg-(--menu) px-px text-(--menu-text)">
            <span className="px-1">Normal</span>
            <span className="px-1 text-(--gray-text) [text-shadow:1px_1px_0_var(--button-hilight)]">Disabled</span>
            <span className="bg-(--menu-hilight) px-1 text-(--hilight-text)">Selected</span>
          </div>

          <WindowContent className="bg-(--button-face) p-0.5">
            <div className={`flex ${compact ? 'h-13' : 'h-11'} shadow-(--shadow-border-field)`}>
              <div className="flex-1 bg-(--window) p-1 text-(--window-text)">
                Window Text
              </div>
            </div>
          </WindowContent>
        </WindowFrame>
      </Window>

      <Window active positioning="absolute" maximizable={false}>
        <WindowFrame className={`${messagePos} min-w-0! min-h-0!`}>
          <WindowTitleBar>
            <WindowTitle>Message Box</WindowTitle>
            <WindowButtons>
              <WindowCloseButton tabIndex={-1} />
            </WindowButtons>
          </WindowTitleBar>

          <WindowContent className="flex flex-col gap-1.5 bg-(--button-face) px-2 py-1.5 text-(--button-text)">
            <span>Message Text</span>
            <div className="flex justify-center">
              <Button tabIndex={-1} className="h-4.5 min-h-0 min-w-14 px-2 py-0">
                OK
              </Button>
            </div>
          </WindowContent>
        </WindowFrame>
      </Window>
    </div>
  )
}
