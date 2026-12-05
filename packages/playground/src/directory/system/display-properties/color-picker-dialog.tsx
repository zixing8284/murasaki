import {
  Button,
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
  TextBox,
} from '@murasaki-io/react98'
import { useRef, useState } from 'react'
import { assetPath } from '../../../lib/asset-path'
import { ICON } from '../../../lib/icons'
import { ModalWindow } from '../../../shell/window/modal-window'
import { useModalWindowHost } from '../../../shell/window/modal-window-host-context'

const BASIC_COLORS = [
  '#ff8080',
  '#ffff80',
  '#80ff80',
  '#00ff80',
  '#80ffff',
  '#0080ff',
  '#ff80c0',
  '#ff80ff',
  '#ff0000',
  '#ff8040',
  '#80ff00',
  '#00ff40',
  '#00ffff',
  '#0080c0',
  '#8080c0',
  '#ff00ff',
  '#804040',
  '#808000',
  '#00ff00',
  '#008080',
  '#004080',
  '#8080ff',
  '#800040',
  '#ff0080',
  '#800000',
  '#ff8000',
  '#008000',
  '#008040',
  '#0000ff',
  '#0000a0',
  '#800080',
  '#400080',
  '#030303',
  '#808000',
  '#808040',
  '#808080',
  '#408080',
  '#c0c0c0',
  '#400040',
  '#ffffff',
]

const BASIC_COLOR_SWATCHES = BASIC_COLORS.map((color, index) => ({
  id: `basic-${index}`,
  color,
}))

const WINDOW_WIDTH = 450
const WINDOW_HEIGHT = 392
// The Color window opens down and to the right of its parent window.
const WINDOW_OFFSET = { left: 357, top: 51 }

// Hue across, lightness up, at full saturation.
const AREA_BACKGROUND
  = 'linear-gradient(to bottom, #fff 0%, rgb(255 255 255 / 0) 50%, rgb(0 0 0 / 0) 50%, #000 100%), linear-gradient(to right, #f00 0%, #ff0 16.667%, #0f0 33.333%, #0ff 50%, #00f 66.667%, #f0f 83.333%, #f00 100%)'

const SWATCH_CLASS
  = 'h-[17px] w-5 bg-(--color-picker-color) p-0 shadow-(--shadow-border-field) outline-none data-selected:ring-0 data-[active-swatch=true]:h-[19px] data-[active-swatch=true]:w-5.5 data-[active-swatch=true]:border data-[active-swatch=true]:border-black data-[active-swatch=true]:outline-1 data-[active-swatch=true]:outline-dotted data-[active-swatch=true]:outline-white data-[active-swatch=true]:-outline-offset-3'
const SWATCH_GRID_CLASS
  = 'ml-px mt-[3px] grid grid-cols-[repeat(8,16px)] auto-rows-[16px] gap-1.5'
const SECTION_LABEL_CLASS
  = 'mb-1 block h-[13px] leading-[13px] whitespace-nowrap text-(--window-text)'

export interface ColorPickerCustomColor {
  id: string
  color: string
}

interface ColorChannels {
  hue: number
  red: number
  saturation: number
  green: number
  lightness: number
  blue: number
}

function parseHex(value: string): [number, number, number] | null {
  const match = /^#([\da-f]{6})$/i.exec(value)
  if (!match)
    return null
  const [, hex] = match
  return [
    Number.parseInt(hex.slice(0, 2), 16),
    Number.parseInt(hex.slice(2, 4), 16),
    Number.parseInt(hex.slice(4, 6), 16),
  ]
}

function getColorChannels(value: string): ColorChannels | null {
  const rgb = parseHex(value)
  if (!rgb)
    return null

  const [red, green, blue] = rgb
  const r = red / 255
  const g = green / 255
  const b = blue / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min
  const lightness = (max + min) / 2
  const saturation
    = delta === 0
      ? 0
      : delta / (1 - Math.abs(2 * lightness - 1))

  let hue = 0
  if (delta !== 0) {
    if (max === r)
      hue = ((g - b) / delta) % 6
    else if (max === g)
      hue = (b - r) / delta + 2
    else hue = (r - g) / delta + 4
    hue *= 60
    if (hue < 0)
      hue += 360
  }

  return {
    hue: Math.round(hue),
    red,
    saturation: Math.round(saturation * 100),
    green,
    lightness: Math.round(lightness * 100),
    blue,
  }
}

function hslToHex(hue: number, saturation: number, lightness: number): string {
  const s = saturation / 100
  const l = lightness / 100
  const a = s * Math.min(l, 1 - l)
  const channel = (n: number): string => {
    const k = (n + hue / 30) % 12
    const value = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${channel(0)}${channel(8)}${channel(4)}`
}

function getMatchingSwatchId(
  value: string,
  customColors: ColorPickerCustomColor[],
): string | null {
  const normalizedValue = value.toLowerCase()
  const swatches = [
    ...BASIC_COLOR_SWATCHES,
    ...customColors,
  ]
  return (
    swatches.find(swatch => swatch.color.toLowerCase() === normalizedValue)
      ?.id ?? null
  )
}

interface ColorFieldProps {
  label: string
  value: number | undefined
}

function ColorField({ label, value }: ColorFieldProps): React.ReactElement {
  const [accelerator, ...rest] = label
  return (
    <label className="flex h-5.25 items-center">
      <span className="w-6.5 whitespace-nowrap text-center text-(--window-text)">
        <u>{accelerator}</u>
        {`${rest.join('')}:`}
      </span>
      <TextBox
        aria-label={label}
        className="w-7 pl-1 pr-1 read-only:bg-(--window) read-only:text-(--window-text)"
        readOnly
        value={value === undefined
          ? ''
          : String(value)}
      />
    </label>
  )
}

function SliderArrow(): React.ReactElement {
  return (
    <svg
      aria-hidden="true"
      className="block"
      height="8"
      shapeRendering="crispEdges"
      viewBox="0 0 8 8"
      width="8"
    >
      <path d="M6 0v8H5V7H4V6H3V5H2V3H3V2H4V1H5V0z" fill="#000" />
    </svg>
  )
}

interface ColorPickerDialogProps {
  label: string
  value: string
  customColors: ColorPickerCustomColor[]
  onValueChange: (value: string) => void
  onValueInput: (value: string) => void
  onValueCancel: (value: string) => void
  onCustomColorsChange: (colors: ColorPickerCustomColor[]) => void
}

export function ColorPickerDialog({
  label,
  value,
  customColors,
  onValueChange,
  onValueInput,
  onValueCancel,
  onCustomColorsChange,
}: ColorPickerDialogProps): React.ReactElement {
  const host = useModalWindowHost()
  const [open, setOpen] = useState(false)
  const [color, setColor] = useState(value)
  const [activeSwatchId, setActiveSwatchId] = useState<string | null>(null)
  const originalColorRef = useRef(value)
  const nextCustomColorRef = useRef(0)
  const lastHueRef = useRef(getColorChannels(value)?.hue ?? 0)
  const channels = getColorChannels(color)
  const hue
    = channels && channels.saturation > 0
      ? channels.hue
      : lastHueRef.current

  function handleOpen(): void {
    host?.onActivate()
    originalColorRef.current = value
    lastHueRef.current = getColorChannels(value)?.hue ?? lastHueRef.current
    setColor(value)
    setActiveSwatchId(getMatchingSwatchId(value, customColors))
    setOpen(true)
  }

  function handleColorChange(
    nextColor: string,
    details: {
      reason: string
      color: { coords: [number | null, number | null, number | null] }
    },
  ): void {
    let next = nextColor
    const [nextHue, , nextLightness] = details.color.coords
    if (nextHue !== null)
      lastHueRef.current = nextHue
    const usesColorArea
      = details.reason === 'track-press'
        || details.reason === 'drag'
        || details.reason === 'step-key'
    if (usesColorArea)
      setActiveSwatchId(null)
    // The area and slider only move hue and lightness, so they always land on a fully saturated color.
    if (usesColorArea)
      next = hslToHex(nextHue ?? lastHueRef.current, 100, nextLightness ?? 50)
    setColor(next)
    onValueInput(next)
  }

  function handleApply(): void {
    onValueChange(color)
    setOpen(false)
  }

  function handleCancel(): void {
    onValueCancel(originalColorRef.current)
    setOpen(false)
  }

  function handleAddCustomColor(): void {
    const nextColors = [...customColors]
    const currentSlot = nextColors[nextCustomColorRef.current]
    nextColors[nextCustomColorRef.current] = { ...currentSlot, color }
    nextCustomColorRef.current
      = (nextCustomColorRef.current + 1) % nextColors.length
    onCustomColorsChange(nextColors)
  }

  return (
    <ColorPicker
      aria-label="Color"
      format="hex"
      onValueChange={handleColorChange}
      space="hsl"
      value={color}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Pick ${label.toLowerCase()} color`}
        className="relative h-5.25 w-20.25 cursor-pointer border-none bg-(--button-face) p-0 shadow-(--shadow-raised) active:shadow-(--shadow-sunken) aria-expanded:shadow-(--shadow-sunken) active:*:translate-x-px active:*:translate-y-px aria-expanded:*:translate-x-px aria-expanded:*:translate-y-px"
        onClick={handleOpen}
      >
        <ColorPickerSwatch className="pointer-events-none absolute inset-y-0.75 left-0.75 right-3.75 h-auto w-auto border border-(--window-frame) bg-(--color-picker-color) shadow-none" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0.75 right-2.75 w-0.5 border-l border-l-(--button-shadow) border-r border-r-(--button-hilight)"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-1 top-2.25 h-0.75 w-1.25 bg-(--button-text)"
          style={{
            maskImage: `url("${assetPath('/icons/scrolldown.png')}")`,
            maskRepeat: 'no-repeat',
            WebkitMaskImage: `url("${assetPath('/icons/scrolldown.png')}")`,
            WebkitMaskRepeat: 'no-repeat',
          }}
        />
      </button>

      {open && (
        <ModalWindow
          title="Color"
          icon={(
            <img
              alt=""
              className="size-4 shrink-0"
              draggable={false}
              src={assetPath(ICON.paint.sm)}
            />
          )}
          width={WINDOW_WIDTH}
          height={WINDOW_HEIGHT}
          offset={WINDOW_OFFSET}
          contentClassName="overflow-auto pl-[5px] pt-[7px]"
          onClose={handleCancel}
        >
          <div className="flex h-78.5 pt-6.25">
            <div className="w-51.75 shrink-0 pl-1">
              <section className="mb-2.5 flex flex-col">
                <span className={SECTION_LABEL_CLASS}>Basic colors:</span>
                <ColorPickerSwatches
                  aria-label="Basic colors"
                  className={`${SWATCH_GRID_CLASS} mb-2`}
                >
                  {BASIC_COLOR_SWATCHES.map(({ id, color: basicColor }) => (
                    <ColorPickerSwatchItem
                      key={id}
                      className={SWATCH_CLASS}
                      data-active-swatch={
                        activeSwatchId === id
                        && basicColor.toLowerCase() === color.toLowerCase()
                          ? 'true'
                          : undefined
                      }
                      title={basicColor}
                      value={basicColor}
                      onFocus={() => setActiveSwatchId(id)}
                      onClick={() => setActiveSwatchId(id)}
                    />
                  ))}
                </ColorPickerSwatches>
              </section>

              <section className="mb-2.5 flex flex-col">
                <span className={SECTION_LABEL_CLASS}>Custom colors:</span>
                <ColorPickerSwatches
                  aria-label="Custom colors"
                  className={`${SWATCH_GRID_CLASS} mb-2.5`}
                >
                  {customColors.map(customColor => (
                    <ColorPickerSwatchItem
                      key={customColor.id}
                      className={SWATCH_CLASS}
                      data-active-swatch={
                        activeSwatchId === customColor.id
                        && customColor.color.toLowerCase() === color.toLowerCase()
                          ? 'true'
                          : undefined
                      }
                      title={customColor.color}
                      value={customColor.color}
                      onFocus={() => setActiveSwatchId(customColor.id)}
                      onClick={() => setActiveSwatchId(customColor.id)}
                    />
                  ))}
                </ColorPickerSwatches>
              </section>

              <label className="flex flex-col">
                <span className={SECTION_LABEL_CLASS}>
                  He
                  <u>x</u>
                  :
                </span>
                <TextBox
                  aria-label="Hex"
                  className="ml-px w-42.5 read-only:bg-(--window) read-only:text-(--window-text)"
                  maxLength={7}
                  readOnly
                  value={color.toUpperCase()}
                />
              </label>
            </div>

            <div className="w-56.25 shrink-0">
              <div className="-ml-2 flex gap-1.25">
                <ColorPickerArea
                  className="relative size-45 shrink-0 cursor-crosshair border border-(--button-dk-shadow) border-r-(--button-hilight) border-b-(--button-hilight)"
                  style={{ background: AREA_BACKGROUND }}
                  x="hue"
                  y="lightness"
                >
                  <ColorPickerAreaThumb />
                </ColorPickerArea>
                <ColorPickerSlider
                  channel="lightness"
                  className="relative ml-0.5 h-45 w-3.5 shrink-0 border border-(--button-dk-shadow) border-r-(--button-hilight) border-b-(--button-hilight)"
                  orientation="vertical"
                  style={{
                    background: `linear-gradient(to bottom, #fff, ${hslToHex(hue, 100, 50)}, #000)`,
                  }}
                >
                  <ColorPickerSliderThumb className="absolute flex size-2 items-center justify-center border-none bg-transparent outline-none data-[orientation=vertical]:left-3 data-[orientation=vertical]:[translate:0_-50%]">
                    <SliderArrow />
                  </ColorPickerSliderThumb>
                </ColorPickerSlider>
              </div>

              <div className="-ml-2.25 mt-4.5 flex">
                <ColorPickerSwatch
                  aria-label="Selected color"
                  className="h-10 w-12.5 shrink-0 bg-(--color-picker-color) shadow-(--shadow-status-field)"
                />
                <div
                  aria-label="Color values"
                  className="ml-5.5 grid grid-cols-[65px_65px] gap-x-1.25 gap-y-1.5"
                  role="group"
                >
                  <ColorField label="Hue" value={channels?.hue} />
                  <ColorField label="Red" value={channels?.red} />
                  <ColorField label="Sat" value={channels?.saturation} />
                  <ColorField label="Grn" value={channels?.green} />
                  <ColorField label="Lum" value={channels?.lightness} />
                  <ColorField label="Blue" value={channels?.blue} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex h-9.5 items-start justify-between pl-5 pr-5 pt-2.5">
            <Button className="w-35" onClick={handleAddCustomColor}>
              Add to Custom Colors
            </Button>
            <div className="flex gap-1">
              <Button primary onClick={handleApply}>
                OK
              </Button>
              <Button onClick={handleCancel}>Cancel</Button>
            </div>
          </div>
        </ModalWindow>
      )}
    </ColorPicker>
  )
}
