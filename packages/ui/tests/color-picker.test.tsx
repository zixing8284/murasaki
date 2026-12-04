import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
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
} from '../src'

function Picker(): React.ReactElement {
  const [value, setValue] = useState('#008080')
  return (
    <ColorPicker aria-label="Color" format="hex" name="color" value={value} onValueChange={setValue}>
      <ColorPickerArea><ColorPickerAreaThumb /></ColorPickerArea>
      <ColorPickerSlider channel="hue"><ColorPickerSliderThumb /></ColorPickerSlider>
      <ColorPickerSwatch aria-label="Current color" />
      <ColorPickerInput aria-label="Color value" />
      <ColorPickerSwatches aria-label="Presets">
        <ColorPickerSwatchItem value="#ff0000" />
        <ColorPickerSwatchItem value="#0000ff" />
      </ColorPickerSwatches>
    </ColorPicker>
  )
}

describe('color picker', () => {
  it('updates controlled values, swatch and form input when selecting a preset', async () => {
    const screen = await render(<form><Picker /></form>)
    const options = screen.getByRole('option').elements()
    await userEvent.click(options[0]!)
    const form = screen.container.querySelector('form')!
    expect(new FormData(form).get('color')).toBe('#ff0000')
    expect(options[0]!.getAttribute('aria-selected')).toBe('true')
    expect(screen.getByLabelText('Color value').element()).toHaveProperty('value', '#ff0000')
    expect(getComputedStyle(screen.getByLabelText('Current color').element()).backgroundColor).toBe('rgb(255, 0, 0)')
  })

  it('commits typed colors and rejects invalid input', async () => {
    const screen = await render(<Picker />)
    const input = screen.getByLabelText('Color value')
    await input.fill('#abcdef')
    await userEvent.keyboard('{Enter}')
    expect(input.element()).toHaveProperty('value', '#abcdef')
    await input.fill('not a color')
    await userEvent.keyboard('{Enter}')
    expect(input.element()).toHaveProperty('value', '#abcdef')
  })

  it('provides visible gradients and keyboard-operable sliders', async () => {
    const screen = await render(<Picker />)
    const area = screen.container.querySelector('[data-slot="color-picker-area"]')!
    const slider = screen.container.querySelector('[data-slot="color-picker-slider"]')!
    expect(getComputedStyle(area).backgroundImage).toContain('gradient')
    expect(getComputedStyle(slider).backgroundImage).toContain('gradient')
    const hue = screen.getByRole('slider', { name: 'Hue' })
    const before = hue.element().getAttribute('aria-valuenow')
    hue.element().focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(hue.element().getAttribute('aria-valuenow')).not.toBe(before)
  })
})
