'use client'

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from '@murasaki-io/react98'
import { useState } from 'react'

const colors = [
  '#008080',
  '#000080',
  '#800000',
  '#808000',
  '#008000',
  '#800080',
  '#c0c0c0',
  '#ffffff',
]

export function ColorPickerBasicDemo(): React.ReactElement {
  const [value, setValue] = useState('#008080')
  return (
    <ColorPicker aria-label="Color" className="flex w-fit flex-col gap-3" format="hex" value={value} onValueChange={setValue}>
      <ColorPickerArea><ColorPickerAreaThumb /></ColorPickerArea>
      <ColorPickerSlider channel="hue"><ColorPickerSliderThumb /></ColorPickerSlider>
      <div className="flex items-center gap-2">
        <ColorPickerSwatch />
        <ColorPickerInput aria-label="Color value" className="w-24" />
      </div>
      <ColorPickerSwatches aria-label="Presets">
        {colors.map(color => <ColorPickerSwatchItem key={color} value={color} />)}
      </ColorPickerSwatches>
    </ColorPicker>
  )
}
