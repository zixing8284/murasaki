import type { ReactElement } from 'react'

/** Win98-style hollow seek thumb with four bevel layers. */
export function SeekThumbIcon(): ReactElement {
  return (
    <svg aria-hidden="true" width={15} height={21} viewBox="0 0 15 21" fill="none" shapeRendering="crispEdges">
      <rect x="0" y="0" width="13" height="2" fill="var(--button-hilight)" />
      <rect x="0" y="0" width="2" height="21" fill="var(--button-hilight)" />
      <rect x="13" y="0" width="2" height="21" fill="var(--button-dk-shadow)" />
      <rect x="2" y="19" width="13" height="2" fill="var(--button-dk-shadow)" />
      <rect x="2" y="2" width="9" height="2" fill="var(--button-face)" />
      <rect x="2" y="2" width="2" height="17" fill="var(--button-face)" />
      <rect x="11" y="2" width="2" height="17" fill="var(--button-shadow)" />
      <rect x="2" y="17" width="9" height="2" fill="var(--button-shadow)" />
    </svg>
  )
}

// Each path follows a 14×14 pixel grid instead of relying on antialiased curves.
function PixelIcon({ path }: { path: string }): ReactElement {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="var(--button-text)" shapeRendering="crispEdges">
      <path d={path} />
    </svg>
  )
}

export function PlayIcon(): ReactElement {
  return <PixelIcon path="M3 1h1v1h2v1h1v1h2v1h1v1h2v2h-2v1H9v1H7v1H6v1H4v1H3z" />
}

export function PauseIcon(): ReactElement {
  return <PixelIcon path="M2 1h4v12H2zM8 1h4v12H8z" />
}

export function StopIcon(): ReactElement {
  return <PixelIcon path="M2 2h10v10H2z" />
}

export function PreviousIcon(): ReactElement {
  return <PixelIcon path="M1 2h2v10H1zM12 2h1v10h-1v-1h-2v-1H9V9H7V8H5V6h2V5h2V4h1V3h2z" />
}

export function NextIcon(): ReactElement {
  return <PixelIcon path="M11 2h2v10h-2zM1 2h1v1h2v1h1v1h2v1h2v2H7v1H5v1H4v1H2v1H1z" />
}

export function RewindIcon(): ReactElement {
  return <PixelIcon path="M6 2h1v10H6v-1H5v-1H4V9H3V8H2V6h1V5h1V4h1V3h1zM12 2h1v10h-1v-1h-1v-1h-1V9H9V8H8V6h1V5h1V4h1V3h1z" />
}

export function FastForwardIcon(): ReactElement {
  return <PixelIcon path="M1 2h1v1h1v1h1v1h1v1h1v2H5v1H4v1H3v1H2v1H1zM7 2h1v1h1v1h1v1h1v1h1v2h-1v1h-1v1H9v1H8v1H7z" />
}

export function ShuffleIcon(): ReactElement {
  return <PixelIcon path="M1 3h4v1h1v1h1v1H6v1H5V6H4V5H1zM7 8h1v1h1v1h2V8h1v1h1v1h1v1h-1v1h-1v1h-1v-1H8v-1H7v-1H6V9h1zM1 9h3V8h1V7h1V6h1V5h1V4h3V2h1v1h1v1h1v1h-1v1h-1v1h-1V6H9v1H8v1H7v1H6v1H5v1H1z" />
}

export function RepeatAllIcon(): ReactElement {
  return <PixelIcon path="M4 1v1h7v1h1v1h1v4h-2V4h-1V3H4v1H3v1H2V4H1V3h1V2h1V1zM2 6h2v4h1v1h5v-1h1V9h1v1h1v1h-1v1h-1v1h-1v-1H4v-1H3v-1H2z" />
}

export function RepeatOneIcon(): ReactElement {
  return <PixelIcon path="M3 1v1h4v1h1v1h1v1H7V4H6V3H3v1H2V3H1V2h1V1zM1 6h2v4h1v1h3v-1h1v1h1v1H8v1H7v-1H3v-1H2v-1H1zM11 4h1v6h-1V6h-1V5h1zM10 10h3v1h-3z" />
}

export function EjectIcon(): ReactElement {
  return <PixelIcon path="M6 1h2v1h1v1h1v1h1v1h1v1h1v2H1V6h1V5h1V4h1V3h1V2h1zM1 10h12v3H1z" />
}

export function VolumeHighIcon(): ReactElement {
  return <PixelIcon path="M5 2h1v10H5v-1H4v-1H3V9H1V5h2V4h1V3h1zM8 4h1v1h1v4H9v1H8V8h1V6H8zM10 2h1v1h1v2h1v4h-1v2h-1v1h-1v-2h1V9h1V5h-1V4h-1z" />
}

export function VolumeLowIcon(): ReactElement {
  return <PixelIcon path="M5 2h1v10H5v-1H4v-1H3V9H1V5h2V4h1V3h1zM8 4h1v1h1v4H9v1H8V8h1V6H8z" />
}

export function VolumeMutedIcon(): ReactElement {
  return <PixelIcon path="M5 2h1v10H5v-1H4v-1H3V9H1V5h2V4h1V3h1zM8 4h1v1h1v1h1V5h1V4h1v2h-1v1h-1v1h1v1h1v2h-1v-1h-1V9h-1v1H9v1H8V9h1V8h1V7H9V6H8z" />
}

export function PlaylistIcon(): ReactElement {
  return <PixelIcon path="M1 2h9v1H1zM1 5h9v1H1zM1 8h6v1H1zM1 11h6v1H1zM9 8h1v1h2v1h1v1h-1v1h-2v1H9z" />
}

export function StretchIcon(): ReactElement {
  return <PixelIcon path="M1 3h12v1H1zM1 10h12v1H1zM1 4h1v6H1zM12 4h1v6h-1zM3 7h8v1H3zM4 6h1v3H4zM5 5h1v1H5zM5 9h1v1H5zM9 6h1v3H9zM8 5h1v1H8zM8 9h1v1H8z" />
}

export function FullscreenIcon(): ReactElement {
  return <PixelIcon path="M1 1h4v1H2v3H1zM9 1h4v4h-1V2H9zM1 9h1v3h3v1H1zM12 9h1v4H9v-1h3z" />
}
