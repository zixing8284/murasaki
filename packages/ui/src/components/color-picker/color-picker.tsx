import type * as React from 'react'
import {
  ColorPickerArea as Area,
  ColorPickerAreaThumb as AreaThumb,
  ColorPicker as ColorPickerRoot,
  ColorPickerInput as Input,
  ColorPickerSlider as Slider,
  ColorPickerSliderThumb as SliderThumb,
  ColorPickerSwatch as Swatch,
  ColorPickerSwatches as Swatches,
  ColorPickerSwatchItem as SwatchItem,
} from '@ui-sdk/react/color-picker'
import { cn } from '../../lib/utils'

export const ColorPicker = ColorPickerRoot
export type ColorPickerProps = React.ComponentProps<typeof ColorPicker>

type StyledProps<T extends React.ElementType> = Omit<React.ComponentProps<T>, 'className'> & {
  className?: string
}

export type ColorPickerAreaProps = StyledProps<typeof Area>
export function ColorPickerArea({ className, ...props }: ColorPickerAreaProps): React.ReactElement {
  return <Area className={cn('relative size-[180px] cursor-crosshair border border-(--button-dk-shadow) border-r-(--button-hilight) border-b-(--button-hilight) [background:var(--color-area-background)]', className)} {...props} />
}

export type ColorPickerAreaThumbProps = StyledProps<typeof AreaThumb>
export function ColorPickerAreaThumb({ children, className, ...props }: ColorPickerAreaThumbProps): React.ReactElement {
  return (
    <AreaThumb className={cn('absolute flex size-[9px] items-center justify-center bg-transparent outline-none [translate:-50%_-50%]', className)} {...props}>
      {children ?? (
        <svg aria-hidden="true" height="9" shapeRendering="crispEdges" viewBox="0 0 9 9" width="9">
          <path d="M3 0h3v3h3v3H6v3H3V6H0V3h3z" fill="#fff" />
          <path d="M4 1h1v3h3v1H5v3H4V5H1V4h3z" fill="#000" />
        </svg>
      )}
    </AreaThumb>
  )
}

export type ColorPickerSliderProps = StyledProps<typeof Slider>
export function ColorPickerSlider({ className, ...props }: ColorPickerSliderProps): React.ReactElement {
  return <Slider className={cn('relative h-[14px] w-[180px] border border-(--button-dk-shadow) border-r-(--button-hilight) border-b-(--button-hilight) [background:var(--color-slider-background)] data-[orientation=vertical]:h-[180px] data-[orientation=vertical]:w-[14px]', className)} {...props} />
}

export type ColorPickerSliderThumbProps = StyledProps<typeof SliderThumb>
export function ColorPickerSliderThumb({ children, className, ...props }: ColorPickerSliderThumbProps): React.ReactElement {
  return (
    <SliderThumb className={cn('absolute size-[9px] border border-(--window-frame) bg-(--button-face) data-[orientation=horizontal]:top-1/2 data-[orientation=horizontal]:[translate:-50%_-50%] data-[orientation=vertical]:left-1/2 data-[orientation=vertical]:[translate:-50%_50%] focus-visible:outline focus-visible:outline-1', className)} {...props}>
      {children}
    </SliderThumb>
  )
}

export type ColorPickerInputProps = StyledProps<typeof Input>
export function ColorPickerInput({ className, ...props }: ColorPickerInputProps): React.ReactElement {
  return <Input className={cn('h-5.25 border-none bg-(--window) pl-2 pr-1.5 text-(--window-text) shadow-(--shadow-border-field) outline-none disabled:bg-(--button-face) disabled:text-(--gray-text)', className)} {...props} />
}

export type ColorPickerSwatchProps = StyledProps<typeof Swatch>
export function ColorPickerSwatch({ className, ...props }: ColorPickerSwatchProps): React.ReactElement {
  return <Swatch className={cn('h-10 w-[50px] bg-(--color-picker-color) shadow-(--shadow-status-field)', className)} {...props} />
}

export type ColorPickerSwatchesProps = StyledProps<typeof Swatches>
export function ColorPickerSwatches({ className, ...props }: ColorPickerSwatchesProps): React.ReactElement {
  return <Swatches className={cn('grid grid-cols-8 gap-1', className)} {...props} />
}

export type ColorPickerSwatchItemProps = StyledProps<typeof SwatchItem>
export function ColorPickerSwatchItem({ className, ...props }: ColorPickerSwatchItemProps): React.ReactElement {
  return <SwatchItem className={cn('h-[17px] w-5 bg-(--color-picker-color) p-0 shadow-(--shadow-border-field) data-selected:ring-1 data-selected:ring-(--window-text) focus-visible:outline focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-(--window-text)', className)} {...props} />
}
