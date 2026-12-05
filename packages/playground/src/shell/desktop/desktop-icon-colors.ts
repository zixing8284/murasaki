function linearChannel(channel: number): number {
  const value = channel / 255
  return value <= 0.04045
    ? value / 12.92
    : ((value + 0.055) / 1.055) ** 2.4
}

export function getDesktopIconLabelColors(
  desktopColor: string,
  labelColor: string,
  hasWallpaper: boolean,
): { background: string, text: string } {
  const background = hasWallpaper ? labelColor : desktopColor
  const red = linearChannel(Number.parseInt(background.slice(1, 3), 16))
  const green = linearChannel(Number.parseInt(background.slice(3, 5), 16))
  const blue = linearChannel(Number.parseInt(background.slice(5, 7), 16))
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue

  // Choose whichever of black and white has the higher WCAG contrast ratio.
  return {
    background: hasWallpaper ? labelColor : 'transparent',
    text: luminance > Math.sqrt(0.0525) - 0.05
      ? '#000000'
      : '#ffffff',
  }
}
