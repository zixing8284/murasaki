import type { ColorPickerCustomColor } from '../src/directory/system/display-properties/color-picker-dialog'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { ColorPickerDialog } from '../src/directory/system/display-properties/color-picker-dialog'
import { ShellInputProvider } from '../src/shell/input/shell-input'
import '../src/style.css'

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

const DEFAULT_CUSTOM_COLORS: ColorPickerCustomColor[] = Array.from(
  { length: 16 },
  (_, index) => ({ id: `custom-${index}`, color: '#ffffff' }),
)

interface RenderOptions {
  onValueChange?: (value: string) => void
  onValueInput?: (value: string) => void
  onValueCancel?: (value: string) => void
  onCustomColorsChange?: (colors: ColorPickerCustomColor[]) => void
}

async function renderPicker({
  onValueChange = vi.fn(),
  onValueInput = vi.fn(),
  onValueCancel = vi.fn(),
  onCustomColorsChange = vi.fn(),
}: RenderOptions = {}) {
  const screen = await render(
    <ShellInputProvider rootElement={document.body}>
      <ColorPickerDialog
        label="Desktop background"
        value="#008080"
        customColors={DEFAULT_CUSTOM_COLORS}
        onCustomColorsChange={onCustomColorsChange}
        onValueChange={onValueChange}
        onValueInput={onValueInput}
        onValueCancel={onValueCancel}
      />
    </ShellInputProvider>,
  )
  return screen
}

async function openPicker(screen: Awaited<ReturnType<typeof renderPicker>>): Promise<HTMLElement> {
  await userEvent.click(screen.getByRole('button', { name: 'Pick desktop background color' }))
  await expect.poll(() => document.querySelector('[role="dialog"]')).not.toBeNull()
  return document.querySelector<HTMLElement>('[role="dialog"]')!
}

describe('display properties color picker', () => {
  beforeEach(async () => {
    await page.viewport(1280, 900)
  })

  it('lays the Color window out exactly like the Win99 reference', async () => {
    const screen = await renderPicker()

    const trigger = screen.container.querySelector<HTMLButtonElement>(
      'button[aria-label="Pick desktop background color"]',
    )
    expect(trigger?.getBoundingClientRect().width).toBe(80)
    expect(trigger?.getBoundingClientRect().height).toBe(20)

    const dialog = await openPicker(screen)
    const origin = dialog.getBoundingClientRect()
    expect(origin.width).toBe(450)
    expect(origin.height).toBe(392)

    const boxOf = (element: Element | null | undefined): number[] => {
      const rect = element!.getBoundingClientRect()
      return [
        rect.left - origin.left,
        rect.top - origin.top,
        rect.width,
        rect.height,
      ].map(Math.round)
    }
    const input = (name: string): Element | null => dialog.querySelector(`input[aria-label="${name}"]`)
    const button = (name: string): Element | undefined =>
      [
        ...dialog.querySelectorAll('button'),
      ].find(candidate => candidate.textContent === name)

    const basicSwatches = dialog.querySelectorAll('[aria-label="Basic colors"] [data-slot="color-picker-swatch-item"]')
    const customSwatches = dialog.querySelectorAll('[aria-label="Custom colors"] [data-slot="color-picker-swatch-item"]')
    expect([...basicSwatches].map(swatch => swatch.getAttribute('title'))).toEqual(BASIC_COLORS)
    expect(customSwatches).toHaveLength(16)

    // The selected swatch grows a 1px black border, just like Win99.
    expect(boxOf(basicSwatches[0])).toEqual([14, 74, 20, 17])
    expect(boxOf(basicSwatches[7])).toEqual([168, 74, 20, 17])
    expect(boxOf(basicSwatches[32])).toEqual([14, 162, 20, 17])
    expect(boxOf(basicSwatches[19])).toEqual([80, 118, 22, 19])
    expect(boxOf(customSwatches[0])).toEqual([14, 216, 20, 17])
    expect(boxOf(customSwatches[15])).toEqual([168, 238, 20, 17])
    expect(boxOf(input('Hex'))).toEqual([14, 291, 170, 21])

    expect(boxOf(dialog.querySelector('[data-slot="color-picker-area"]'))).toEqual([208, 54, 180, 180])
    expect(boxOf(dialog.querySelector('[data-slot="color-picker-slider"]'))).toEqual([395, 54, 14, 180])
    expect(boxOf(dialog.querySelector('[aria-label="Selected color"]'))).toEqual([207, 252, 50, 40])
    expect(boxOf(input('Hue'))).toEqual([305, 252, 28, 21])
    expect(boxOf(input('Red'))).toEqual([375, 252, 28, 21])
    expect(boxOf(input('Blue'))).toEqual([375, 306, 28, 21])

    expect(boxOf(button('Add to Custom Colors'))).toEqual([29, 353, 140, 23])
    expect(boxOf(button('OK'))).toEqual([272, 353, 75, 23])
    expect(boxOf(button('Cancel'))).toEqual([351, 353, 75, 23])

    const readout = (name: string): string | undefined => (input(name) as HTMLInputElement | null)?.value
    expect(readout('Hex')).toBe('#008080')
    expect([
      readout('Hue'),
      readout('Sat'),
      readout('Lum'),
    ]).toEqual(['180', '100', '25'])
    expect([
      readout('Red'),
      readout('Grn'),
      readout('Blue'),
    ]).toEqual(['0', '128', '128'])
    expect((input('Hex') as HTMLInputElement).readOnly).toBe(true)
  })

  it('floats as a draggable window and ignores clicks outside of it', async () => {
    const screen = await renderPicker()
    const dialog = await openPicker(screen)
    const before = dialog.getBoundingClientRect()
    const titleBar = dialog.querySelector<HTMLElement>('[class*="touch-none"]')!
    const handle = titleBar.getBoundingClientRect()
    const x = handle.left + 40
    const y = handle.top + 8

    titleBar.dispatchEvent(new MouseEvent('mousedown', {
      bubbles: true,
      button: 0,
      clientX: x,
      clientY: y,
    }))
    document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: x + 30, clientY: y + 20 }))
    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, clientX: x + 30, clientY: y + 20 }))

    const after = dialog.getBoundingClientRect()
    expect(after.left - before.left).toBe(30)
    expect(after.top - before.top).toBe(20)

    await userEvent.click(document.body)
    expect(document.querySelector('[role="dialog"]')).toBe(dialog)
  })

  it('adds a chosen color to custom colors and applies it with OK', async () => {
    const onValueChange = vi.fn()
    const onValueInput = vi.fn()
    const onCustomColorsChange = vi.fn()
    const onValueCancel = vi.fn()
    const screen = await renderPicker({
      onValueChange,
      onValueInput,
      onCustomColorsChange,
      onValueCancel,
    })
    const dialog = await openPicker(screen)

    await userEvent.click(dialog.querySelector<HTMLButtonElement>('button[title="#ff0000"]')!)
    await userEvent.click(screen.getByRole('button', { name: 'Add to Custom Colors' }))
    expect(onCustomColorsChange).toHaveBeenLastCalledWith([
      { ...DEFAULT_CUSTOM_COLORS[0], color: '#ff0000' },
      ...DEFAULT_CUSTOM_COLORS.slice(1),
    ])
    expect(onValueInput).toHaveBeenLastCalledWith('#ff0000')

    await userEvent.click(screen.getByRole('button', { name: 'OK' }))
    expect(onValueChange).toHaveBeenCalledWith('#ff0000')
    expect(onValueCancel).not.toHaveBeenCalled()
    await expect.poll(() => document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('always lands on a fully saturated color when using the area', async () => {
    const onValueInput = vi.fn()
    const screen = await renderPicker({ onValueInput })
    const dialog = await openPicker(screen)

    await userEvent.click(dialog.querySelector<HTMLButtonElement>('button[title="#808080"]')!)
    expect(onValueInput).toHaveBeenLastCalledWith('#808080')

    dialog.querySelector<HTMLElement>('[data-slot="color-picker-area-thumb"]')!.focus()
    await userEvent.keyboard('{ArrowUp}')
    const [, red, green] = /^#(..)(..)../.exec(onValueInput.mock.lastCall![0] as string)!
    expect(red).not.toBe(green)
  })

  it('restores the original color when Cancel or Escape closes the window', async () => {
    const onValueChange = vi.fn()
    const onValueCancel = vi.fn()
    const screen = await renderPicker({ onValueChange, onValueCancel })
    const dialog = await openPicker(screen)

    await userEvent.click(dialog.querySelector<HTMLButtonElement>('button[title="#ff0000"]')!)
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onValueCancel).toHaveBeenLastCalledWith('#008080')
    await expect.poll(() => document.querySelector('[role="dialog"]')).toBeNull()

    await openPicker(screen)
    await userEvent.keyboard('{Escape}')
    expect(onValueCancel).toHaveBeenCalledTimes(2)
    expect(onValueChange).not.toHaveBeenCalled()
    await expect.poll(() => document.querySelector('[role="dialog"]')).toBeNull()
  })
})
