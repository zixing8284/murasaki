import {
  Button,
  TextBox,
  Window,
  WindowButtons,
  WindowCloseButton,
  WindowContent,
  WindowFrame,
  WindowPortal,
  WindowTitle,
  WindowTitleBar,
} from '@murasaki-io/react98'
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from '@ui-sdk/react/color-picker'
import { useEffect, useId, useRef, useState } from 'react'
import { assetPath } from '../../../lib/asset-path'
import { ICON } from '../../../lib/icons'
import { useShellWindowInteraction } from '../../../shell/input/use-shell-window-interaction'
import { useColorWindowHost } from './color-window-host-context'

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
const WINDOW_GAP = 12
const WINDOW_TOP_OFFSET = 51

// Hue across, lightness up, at full saturation.
const AREA_BACKGROUND = 'linear-gradient(to bottom, #fff 0%, rgb(255 255 255 / 0) 50%, rgb(0 0 0 / 0) 50%, #000 100%), linear-gradient(to right, #f00 0%, #ff0 16.667%, #0f0 33.333%, #0ff 50%, #00f 66.667%, #f0f 83.333%, #f00 100%)'

const SWATCH_CLASS = 'h-[17px] w-5 bg-(--color-picker-color) p-0 shadow-(--shadow-border-field) outline-none data-[active-swatch=true]:h-[19px] data-[active-swatch=true]:w-[22px] data-[active-swatch=true]:border data-[active-swatch=true]:border-black data-[active-swatch=true]:outline-1 data-[active-swatch=true]:outline-dotted data-[active-swatch=true]:outline-white data-[active-swatch=true]:-outline-offset-3'
const SWATCH_GRID_CLASS = 'ml-px mt-[3px] grid grid-cols-[repeat(8,16px)] auto-rows-[16px] gap-1.5'
const SECTION_LABEL_CLASS = 'mb-1 block h-[13px] leading-[13px] whitespace-nowrap text-(--window-text)'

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
  const saturation = delta === 0
    ? 0
    : delta / (1 - Math.abs(2 * lightness - 1))

  let hue = 0
  if (delta !== 0) {
    if (max === r)
      hue = ((g - b) / delta) % 6
    else if (max === g)
      hue = (b - r) / delta + 2
    else
      hue = (r - g) / delta + 4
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
    return Math.round(value * 255).toString(16).padStart(2, '0')
  }
  return `#${channel(0)}${channel(8)}${channel(4)}`
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function getInitialPosition(trigger: HTMLElement, container: HTMLElement | null): { left: number, top: number } {
  const bounds = container?.getBoundingClientRect()
  const originLeft = bounds?.left ?? 0
  const originTop = bounds?.top ?? 0
  const width = bounds?.width ?? document.documentElement.clientWidth
  const height = bounds?.height ?? document.documentElement.clientHeight
  const maxLeft = Math.max(0, width - WINDOW_WIDTH)
  const maxTop = Math.max(0, height - WINDOW_HEIGHT)
  const parent = trigger.closest<HTMLElement>('[data-window-frame]')?.getBoundingClientRect()
  const leftOfParent = parent
    ? parent.left - originLeft - WINDOW_WIDTH - WINDOW_GAP
    : undefined
  const rightOfParent = parent
    ? parent.right - originLeft + WINDOW_GAP
    : undefined
  const centeredOnParent = parent
    ? parent.left - originLeft + (parent.width - WINDOW_WIDTH) / 2
    : maxLeft / 2
  const preferredLeft = rightOfParent !== undefined && rightOfParent <= maxLeft
    ? rightOfParent
    : leftOfParent !== undefined && leftOfParent >= 0
      ? leftOfParent
      : centeredOnParent

  return {
    left: Math.round(clamp(preferredLeft, 0, maxLeft)),
    top: Math.round(clamp(
      parent
        ? parent.top - originTop + WINDOW_TOP_OFFSET
        : maxTop / 2,
      0,
      maxTop,
    )),
  }
}

function getMatchingSwatchId(value: string, customColors: ColorPickerCustomColor[]): string | null {
  const normalizedValue = value.toLowerCase()
  const swatches = [
    ...BASIC_COLOR_SWATCHES,
    ...customColors,
  ]
  return swatches.find(swatch => swatch.color.toLowerCase() === normalizedValue)?.id ?? null
}

interface ColorFieldProps {
  label: string
  value: number | undefined
}

function ColorField({ label, value }: ColorFieldProps): React.ReactElement {
  const [accelerator, ...rest] = label
  return (
    <label className="flex h-5.25 items-center">
      <span className="w-[26px] whitespace-nowrap text-center text-(--window-text)">
        <u>{accelerator}</u>
        {`${rest.join('')}:`}
      </span>
      <TextBox
        aria-label={label}
        className="w-[28px] pl-1 pr-1 read-only:bg-(--window) read-only:text-(--window-text)"
        readOnly
        value={value === undefined
          ? ''
          : String(value)}
      />
    </label>
  )
}

function Crosshair(): React.ReactElement {
  return (
    <svg aria-hidden="true" className="block" height="9" shapeRendering="crispEdges" viewBox="0 0 9 9" width="9">
      <path d="M3 0h3v3h3v3H6v3H3V6H0V3h3z" fill="#fff" />
      <path d="M4 1h1v3h3v1H5v3H4V5H1V4h3z" fill="#000" />
    </svg>
  )
}

function SliderArrow(): React.ReactElement {
  return (
    <svg aria-hidden="true" className="block" height="8" shapeRendering="crispEdges" viewBox="0 0 8 8" width="8">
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
  const host = useColorWindowHost()
  const colorWindowId = useId()
  const [open, setOpen] = useState(false)
  const [color, setColor] = useState(value)
  const [position, setPosition] = useState({ left: 0, top: 0 })
  const [activeSwatchId, setActiveSwatchId] = useState<string | null>(null)
  const originalColorRef = useRef(value)
  const nextCustomColorRef = useRef(0)
  const lastHueRef = useRef(getColorChannels(value)?.hue ?? 0)
  const channels = getColorChannels(color)
  const hue = channels && channels.saturation > 0
    ? channels.hue
    : lastHueRef.current

  const { frameRef, setFrameRef, setDragHandleRef } = useShellWindowInteraction({
    windowId: `color-${colorWindowId}`,
    container: host?.container ?? null,
    resizable: false,
    onActivate: host?.onActivate,
  })

  useEffect(() => {
    if (open)
      frameRef.current?.focus({ preventScroll: true })
  }, [open, frameRef])

  function handleOpen(event: React.MouseEvent<HTMLButtonElement>): void {
    host?.onActivate()
    originalColorRef.current = value
    lastHueRef.current = getColorChannels(value)?.hue ?? lastHueRef.current
    setColor(value)
    setActiveSwatchId(getMatchingSwatchId(value, customColors))
    setPosition(getInitialPosition(event.currentTarget, host?.container ?? null))
    setOpen(true)
  }

  function handleColorChange(
    nextColor: string,
    details: { reason: string, color: { coords: [number | null, number | null, number | null] } },
  ): void {
    let next = nextColor
    const [nextHue, , nextLightness] = details.color.coords
    if (nextHue !== null)
      lastHueRef.current = nextHue
    const usesColorArea = details.reason === 'track-press' || details.reason === 'drag' || details.reason === 'step-key'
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

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>): void {
    if (event.key !== 'Escape')
      return
    event.stopPropagation()
    handleCancel()
  }

  function handleAddCustomColor(): void {
    const nextColors = [...customColors]
    const currentSlot = nextColors[nextCustomColorRef.current]
    nextColors[nextCustomColorRef.current] = { ...currentSlot, color }
    nextCustomColorRef.current = (nextCustomColorRef.current + 1) % nextColors.length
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
        className="relative h-[21px] w-[81px] cursor-pointer border-none bg-(--button-face) p-0 shadow-(--shadow-raised) active:shadow-(--shadow-sunken) aria-expanded:shadow-(--shadow-sunken) active:*:translate-x-px active:*:translate-y-px aria-expanded:*:translate-x-px aria-expanded:*:translate-y-px"
        onClick={handleOpen}
      >
        <ColorPickerSwatch className="pointer-events-none absolute inset-y-[3px] left-[3px] right-[15px] border border-(--window-frame) bg-(--color-picker-color)" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-[3px] right-[11px] w-[2px] border-l border-l-(--button-shadow) border-r border-r-(--button-hilight)"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-1 top-[9px] h-[3px] w-[5px] bg-(--button-text)"
          style={{
            maskImage: `url("${assetPath('/icons/scrolldown.png')}")`,
            maskRepeat: 'no-repeat',
            WebkitMaskImage: `url("${assetPath('/icons/scrolldown.png')}")`,
            WebkitMaskRepeat: 'no-repeat',
          }}
        />
      </button>

      {open && (
        <Window active={host?.active ?? true} positioning="absolute" maximizable={false}>
          <WindowPortal container={host?.container}>
            <WindowFrame
              ref={setFrameRef}
              aria-label="Color"
              className="max-h-full max-w-full outline-none"
              role="dialog"
              style={{
                width: WINDOW_WIDTH,
                height: WINDOW_HEIGHT,
                left: position.left,
                top: position.top,
                zIndex: host?.zIndex,
              }}
              tabIndex={-1}
              onKeyDown={handleKeyDown}
              onPointerDown={(event) => {
                event.stopPropagation()
                host?.onActivate()
              }}
            >
              <WindowTitleBar ref={setDragHandleRef} className="touch-none">
                <WindowTitle icon={<img alt="" className="size-4 shrink-0" draggable={false} src={assetPath(ICON.paint.sm)} />}>
                  Color
                </WindowTitle>
                <WindowButtons>
                  <WindowCloseButton onClick={handleCancel} />
                </WindowButtons>
              </WindowTitleBar>

              <WindowContent className="overflow-auto pl-[5px] pt-[7px]">
                <div className="flex h-[314px] pt-[25px]">
                  <div className="w-[207px] shrink-0 pl-1">
                    <section className="mb-2.5 flex flex-col">
                      <span className={SECTION_LABEL_CLASS}>Basic colors:</span>
                      <ColorPickerSwatches aria-label="Basic colors" className={`${SWATCH_GRID_CLASS} mb-2`}>
                        {BASIC_COLOR_SWATCHES.map(({ id, color: basicColor }) => (
                          <ColorPickerSwatchItem
                            key={id}
                            className={SWATCH_CLASS}
                            data-active-swatch={
                              activeSwatchId === id && basicColor.toLowerCase() === color.toLowerCase()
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
                      <ColorPickerSwatches aria-label="Custom colors" className={`${SWATCH_GRID_CLASS} mb-2.5`}>
                        {customColors.map(customColor => (
                          <ColorPickerSwatchItem
                            key={customColor.id}
                            className={SWATCH_CLASS}
                            data-active-swatch={
                              activeSwatchId === customColor.id && customColor.color.toLowerCase() === color.toLowerCase()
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
                        className="ml-px w-[170px] read-only:bg-(--window) read-only:text-(--window-text)"
                        maxLength={7}
                        readOnly
                        value={color.toUpperCase()}
                      />
                    </label>
                  </div>

                  <div className="w-[225px] shrink-0">
                    <div className="-ml-2 flex gap-[5px]">
                      <ColorPickerArea
                        className="relative size-[180px] shrink-0 cursor-crosshair border border-(--button-dk-shadow) border-r-(--button-hilight) border-b-(--button-hilight)"
                        style={{ background: AREA_BACKGROUND }}
                        x="hue"
                        y="lightness"
                      >
                        <ColorPickerAreaThumb className="absolute flex size-[9px] items-center justify-center bg-transparent outline-none [translate:-50%_-50%]">
                          <Crosshair />
                        </ColorPickerAreaThumb>
                      </ColorPickerArea>
                      <ColorPickerSlider
                        channel="lightness"
                        className="relative ml-0.5 h-[180px] w-[14px] shrink-0 border border-(--button-dk-shadow) border-r-(--button-hilight) border-b-(--button-hilight)"
                        orientation="vertical"
                        style={{ background: `linear-gradient(to bottom, #fff, ${hslToHex(hue, 100, 50)}, #000)` }}
                      >
                        <ColorPickerSliderThumb className="absolute left-[12px] flex size-2 items-center justify-center bg-transparent outline-none [translate:0_-50%]">
                          <SliderArrow />
                        </ColorPickerSliderThumb>
                      </ColorPickerSlider>
                    </div>

                    <div className="-ml-[9px] mt-[18px] flex">
                      <ColorPickerSwatch
                        aria-label="Selected color"
                        className="h-10 w-[50px] shrink-0 bg-(--color-picker-color) shadow-(--shadow-status-field)"
                      />
                      <div
                        aria-label="Color values"
                        className="ml-[22px] grid grid-cols-[65px_65px] gap-x-[5px] gap-y-1.5"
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

                <div className="flex h-[38px] items-start justify-between pl-5 pr-5 pt-2.5">
                  <Button className="w-[140px]" onClick={handleAddCustomColor}>
                    Add to Custom Colors
                  </Button>
                  <div className="flex gap-1">
                    <Button primary onClick={handleApply}>OK</Button>
                    <Button onClick={handleCancel}>Cancel</Button>
                  </div>
                </div>
              </WindowContent>
            </WindowFrame>
          </WindowPortal>
        </Window>
      )}
    </ColorPicker>
  )
}
