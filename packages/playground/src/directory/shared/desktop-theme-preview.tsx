import type { DesktopIconAssets, SystemThemeColors } from '../../lib/desktop-themes'
import type { WallpaperMode } from '../../lib/wallpapers'
import { assetPath } from '../../lib/asset-path'
import { getContrastTextColor } from '../../lib/desktop-themes'
import { ThemeWindowPreview } from './theme-window-preview'

export interface DesktopThemePreviewProps {
  colors: SystemThemeColors
  wallpaperSrc: string | null
  wallpaperMode: WallpaperMode
  desktopBgColor: string
  iconAssets: DesktopIconAssets
  gradientTitlebar?: boolean
  className?: string
}

interface PreviewDesktopIconProps {
  src: string
  label: string
  textColor: string
  hasWallpaper: boolean
  testId: string
}

function PreviewDesktopIcon({ src, label, textColor, hasWallpaper, testId }: PreviewDesktopIconProps): React.ReactElement {
  return (
    <div
      data-testid={testId}
      className="pointer-events-none flex w-20 flex-col items-center gap-0.5 text-center leading-[1.15]"
      style={{
        color: textColor,
        textShadow: hasWallpaper ? '0 1px 1px rgb(0 0 0 / 0.85)' : undefined,
      }}
    >
      <img
        src={assetPath(src)}
        alt=""
        className="size-8 shrink-0 pixelated"
        draggable={false}
      />
      <span className="px-0.5">{label}</span>
    </div>
  )
}

export function DesktopThemePreview({
  colors,
  wallpaperSrc,
  wallpaperMode,
  desktopBgColor,
  iconAssets,
  gradientTitlebar = true,
  className,
}: DesktopThemePreviewProps): React.ReactElement {
  const resolvedWallpaperUrl = wallpaperSrc
    ? assetPath(wallpaperSrc)
    : null
  const labelTextColor = resolvedWallpaperUrl
    ? '#ffffff'
    : getContrastTextColor(desktopBgColor)

  return (
    <div
      role="img"
      aria-label="Desktop theme preview"
      data-testid="desktop-theme-preview"
      className={`relative size-full overflow-hidden ${className ?? ''}`}
      style={{ backgroundColor: desktopBgColor }}
    >
      {resolvedWallpaperUrl && (
        wallpaperMode === 'tiled'
          ? (
              <div
                className="pointer-events-none absolute inset-0 bg-repeat bg-top-left"
                style={{ backgroundImage: `url(${resolvedWallpaperUrl})` }}
              />
            )
          : wallpaperMode === 'centered'
            ? (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <img
                    src={resolvedWallpaperUrl}
                    alt=""
                    className="max-h-full max-w-full object-contain"
                    draggable={false}
                  />
                </div>
              )
            : wallpaperMode === 'fill'
              ? (
                  <img
                    src={resolvedWallpaperUrl}
                    alt=""
                    className="pointer-events-none absolute inset-0 size-full object-fill"
                    draggable={false}
                  />
                )
              : (
                  <img
                    src={resolvedWallpaperUrl}
                    alt=""
                    className="pointer-events-none absolute inset-0 size-full object-cover"
                    draggable={false}
                  />
                )
      )}

      <div className="absolute top-2.5 left-2 z-1 flex flex-col gap-2">
        <PreviewDesktopIcon
          testId="preview-icon-my-computer"
          src={iconAssets.myComputer.lg}
          label="My Computer"
          textColor={labelTextColor}
          hasWallpaper={Boolean(resolvedWallpaperUrl)}
        />
        <PreviewDesktopIcon
          testId="preview-icon-network-neighborhood"
          src={iconAssets.networkNeighborhood.lg}
          label="Network Neighborhood"
          textColor={labelTextColor}
          hasWallpaper={Boolean(resolvedWallpaperUrl)}
        />
        <PreviewDesktopIcon
          testId="preview-icon-recycle-bin"
          src={iconAssets.recycleBinEmpty.lg}
          label="Recycle Bin"
          textColor={labelTextColor}
          hasWallpaper={Boolean(resolvedWallpaperUrl)}
        />
      </div>

      <ThemeWindowPreview colors={colors} gradientTitlebar={gradientTitlebar} />
    </div>
  )
}
