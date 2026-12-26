export type WallpaperMode = 'tiled' | 'centered' | 'stretch' | 'fill'

export interface WallpaperEntry {
  id: string
  label: string
  src: string
  defaultMode: WallpaperMode
}

export interface WallpaperSettings {
  id: string
  mode: WallpaperMode
}

const WALLPAPER_FILES = [
  'animspace.gif',
  'Ascent.jpg',
  'Autumn.jpg',
  'Azul.jpg',
  'Bliss.jpg',
  'BlueLace16.bmp',
  'CoffeeBean.bmp',
  'Crystal.jpg',
  'Energy_bliss.jpg',
  'FeatherTexture.bmp',
  'Follow.jpg',
  'Friend.jpg',
  'GoneFishing.bmp',
  'Greenstone.bmp',
  'Home.jpg',
  'Moon_flower.jpg',
  'Peace.jpg',
  'Power.jpg',
  'PrairieWind.bmp',
  'Purple_flower.jpg',
  'Radiance.jpg',
  'Red_moon_desert.jpg',
  'Rhododendron.bmp',
  'Ripple.jpg',
  'RiverSumida.bmp',
  'SantaFeStucco.bmp',
  'SoapBubbles.bmp',
  'stars.gif',
  'Stonehenge.jpg',
  'Tulips.jpg',
  'Vortec_space.jpg',
  'Wind.jpg',
  'Windows_XP_Professional.jpg',
  'Zapotec.bmp',
  'bluescreen.png',
  'boxes.png',
  'egypt.png',
  'honey.png',
  'leaves.png',
  'noise.gif',
  'purpleSquares.png',
  'rivets.png',
  'water.gif',
  'zigzag.png',
] as const

export const THEME_WALLPAPERS: readonly WallpaperEntry[] = [
  {
    id: 'theme-60s-usa',
    label: 'The 60\'s USA',
    src: '/wallpaper/themes/60s-usa.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-baseball',
    label: 'Baseball',
    src: '/wallpaper/themes/baseball.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-dangerous-creatures',
    label: 'Dangerous Creatures',
    src: '/wallpaper/themes/dangerous-creatures.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-inside-your-computer',
    label: 'Inside your Computer',
    src: '/wallpaper/themes/inside-your-computer.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-jungle',
    label: 'Jungle',
    src: '/wallpaper/themes/jungle.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-leonardo-da-vinci',
    label: 'Leonardo da Vinci',
    src: '/wallpaper/themes/leonardo-da-vinci.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-more-windows',
    label: 'More Windows',
    src: '/wallpaper/themes/more-windows.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-mystery',
    label: 'Mystery',
    src: '/wallpaper/themes/mystery.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-nature',
    label: 'Nature',
    src: '/wallpaper/themes/nature.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-science',
    label: 'Science',
    src: '/wallpaper/themes/science.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-space',
    label: 'Space',
    src: '/wallpaper/themes/space.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-sports',
    label: 'Sports',
    src: '/wallpaper/themes/sports.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-golden-era',
    label: 'The Golden Era',
    src: '/wallpaper/themes/the-golden-era.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-travel',
    label: 'Travel',
    src: '/wallpaper/themes/travel.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-underwater',
    label: 'Underwater',
    src: '/wallpaper/themes/underwater.jpg',
    defaultMode: 'stretch',
  },
  {
    id: 'theme-windows-98',
    label: 'Windows 98',
    src: '/wallpaper/themes/windows-98.jpg',
    defaultMode: 'stretch',
  },
]

function getDefaultModeForFile(file: string): WallpaperMode {
  return /\.(?:bmp|gif|png)$/i.test(file)
    ? 'tiled'
    : 'centered'
}

function toWallpaperId(file: string): string {
  return file
    .replace(/\.[^.]+$/, '')
    .replace(/(?<=[a-z0-9])[A-Z]/gi, match => `-${match}`)
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
}

function toWallpaperLabel(file: string): string {
  return file
    .replace(/\.[^.]+$/, '')
    .replace(/(?<=[a-z0-9])[A-Z]/gi, match => ` ${match}`)
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export const WALLPAPERS: WallpaperEntry[] = [
  {
    id: 'none',
    label: '(None)',
    src: '',
    defaultMode: 'tiled',
  },
  ...WALLPAPER_FILES.map(file => ({
    id: toWallpaperId(file),
    label: toWallpaperLabel(file),
    src: `/wallpaper/${file}`,
    defaultMode: getDefaultModeForFile(file),
  })),
  ...THEME_WALLPAPERS,
]

const DEFAULT_SETTINGS: WallpaperSettings = {
  id: 'none',
  mode: 'tiled',
}

export function getWallpaperEntry(id: string): WallpaperEntry | undefined {
  return WALLPAPERS.find(w => w.id === id)
}

export function getDefaultWallpaperSettings(): WallpaperSettings {
  return DEFAULT_SETTINGS
}

export const WALLPAPER_MODE_LABELS: Record<WallpaperMode, string> = {
  tiled: 'Tiled',
  centered: 'Centered',
  stretch: 'Stretch',
  fill: 'Fill',
}
