import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'
import { Button, FieldPanel, ScrollArea, ScrollAreaLegacy } from '../src'

async function screenshotPixels(base64: string): Promise<ImageData> {
  const image = new Image()
  image.src = `data:image/png;base64,${base64}`
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const context = canvas.getContext('2d')!
  context.drawImage(image, 0, 0)
  return context.getImageData(0, 0, canvas.width, canvas.height)
}

function pixel(image: ImageData, x: number, y: number): number[] {
  const offset = (y * image.width + x) * 4
  return Array.from(image.data.slice(offset, offset + 4))
}

async function expectChecker(element: HTMLElement, highlight: number[], face: number[]): Promise<void> {
  const image = await screenshotPixels(await page.elementLocator(element).screenshot({ save: false }))
  const sample = (x: number, y: number): number[] => pixel(image, Math.floor((x + 0.5) * image.width / 20), Math.floor((y + 0.5) * image.height / 20))
  expect(sample(4, 4)).toEqual([...highlight, 255])
  expect(sample(5, 4)).toEqual([...face, 255])
  expect(sample(4, 5)).toEqual([...face, 255])
  expect(sample(5, 5)).toEqual([...highlight, 255])
}

describe('scroll-area', () => {
  // === Rendering ===

  it('renders children content', async () => {
    const screen = await render(
      <ScrollArea className="h-25 w-50">
        <p>Hello world</p>
      </ScrollArea>,
    )
    await expect.element(screen.getByText('Hello world')).toBeInTheDocument()
  })

  it('renders a viewport div with overflow-auto', async () => {
    const screen = await render(
      <ScrollArea data-testid="scroll-area" className="h-25 w-50">
        <p>Content</p>
      </ScrollArea>,
    )
    const outer = screen.getByTestId('scroll-area').element()
    // The outer div should be relative
    expect(outer.className).toContain('relative')
    const viewport = outer.firstElementChild!.firstElementChild as HTMLElement
    expect(viewport.className).toContain('overflow-auto')
  })

  it('forwards custom className to outer element', async () => {
    const screen = await render(
      <ScrollArea data-testid="scroll-area" className="my-custom h-25">
        <p>Content</p>
      </ScrollArea>,
    )
    const classes = screen.getByTestId('scroll-area').element().className
    expect(classes).toContain('my-custom')
    expect(classes).toContain('relative')
  })

  it('forwards native HTML attributes', async () => {
    const screen = await render(
      <ScrollArea data-testid="scroll-area" aria-label="Scrollable content" className="h-25">
        <p>Content</p>
      </ScrollArea>,
    )
    const el = screen.getByTestId('scroll-area')
    await expect.element(el).toHaveAttribute('aria-label', 'Scrollable content')
  })

  it('forwards ref to the outer div', async () => {
    let ref: HTMLDivElement | null = null
    await render(
      <ScrollArea
        ref={(el) => { ref = el }}
        data-testid="scroll-area"
        className="h-25"
      >
        <p>Content</p>
      </ScrollArea>,
    )
    expect(ref).toBeInstanceOf(HTMLDivElement)
  })

  // === Scrollbar presence ===

  it('renders scrollbar elements', async () => {
    const screen = await render(
      <ScrollArea data-testid="scroll-area" className="h-25 w-50">
        <div style={{ height: '500px', width: '500px' }}>Tall content</div>
      </ScrollArea>,
    )
    const outer = screen.getByTestId('scroll-area').element()
    await expect.poll(() => outer.querySelector('[data-murasaki-vbar]')).not.toBeNull()
    await expect.poll(() => outer.querySelector('[data-murasaki-hbar]')).not.toBeNull()
  })

  it.each([
    ['ScrollArea', ScrollArea],
    ['ScrollAreaLegacy', ScrollAreaLegacy],
  ])('renders themed pixel checker tracks in both directions for %s', async (_name, Component) => {
    const screen = await render(
      <Component data-testid="area" data-theme="windows-98" className="h-25 w-50" style={{ position: 'fixed', top: 0, left: 0 }}>
        <div style={{ height: 500, width: 500 }} />
      </Component>,
    )
    const area = screen.getByTestId('area').element()
    await expect.poll(() => {
      const bar = area.querySelector<HTMLElement>('[data-murasaki-hbar]')
      return bar && getComputedStyle(bar).display !== 'none'
    }).toBe(true)

    const tracks = ['v', 'h'].map((axis) => {
      const track = area.querySelector<HTMLElement>(`[data-murasaki-track="${axis}"]`)!
      track.querySelector<HTMLElement>('[data-murasaki-thumb]')!.style.visibility = 'hidden'
      Object.assign(track.style, {
        width: '20px',
        height: '20px',
        transformOrigin: 'top left',
      })
      return track
    })

    // Magnify the logical pixels to compensate for the test runner's iframe scale.
    for (const scale of [3, 4, 6]) {
      for (const track of tracks) {
        track.style.transform = `scale(${scale})`
        await expectChecker(track, [255, 255, 255], [212, 208, 200])
      }
    }

    area.dataset.theme = 'lilac'
    for (const track of tracks)
      await expectChecker(track, [216, 213, 236], [174, 168, 217])

    area.style.setProperty('--button-face', '#d068d8')
    area.style.setProperty('--button-alternate-face', '#e8b8f0')
    area.style.setProperty('--button-hilight', '#e8b8f0')
    for (const track of tracks)
      await expectChecker(track, [232, 184, 240], [208, 104, 216])
  })

  it('updates active button checker and bevel when the theme changes', async () => {
    const screen = await render(
      <div data-testid="theme" data-theme="windows-98" style={{ position: 'fixed', top: 0, left: 0 }}>
        <Button
          active
          aria-label="Active task"
          style={{
            width: 20,
            height: 20,
            minWidth: 0,
            minHeight: 0,
            padding: 0,
            transform: 'scale(4)',
            transformOrigin: 'top left',
          }}
        />
      </div>,
    )
    const theme = screen.getByTestId('theme').element()
    const button = screen.getByRole('button', { name: 'Active task' }).element()
    await expectChecker(button, [255, 255, 255], [212, 208, 200])
    const oldShadow = getComputedStyle(button).boxShadow

    theme.dataset.theme = 'lilac'
    await expectChecker(button, [216, 213, 236], [174, 168, 217])
    expect(getComputedStyle(button).boxShadow).not.toBe(oldShadow)

    theme.style.setProperty('--button-face', '#d068d8')
    theme.style.setProperty('--button-alternate-face', '#e8b8f0')
    theme.style.setProperty('--button-hilight', '#e8b8f0')
    await expectChecker(button, [232, 184, 240], [208, 104, 216])
  })

  it.each([0.75, 1, 1.5])('matches a pixelated bitmap reference at scale %s', async (scale) => {
    const screen = await render(
      <ScrollArea data-testid="area" data-theme="lilac" className="h-25 w-50" style={{ position: 'fixed', top: 0, left: 0 }}>
        <div style={{ height: 500 }} />
      </ScrollArea>,
    )
    const area = screen.getByTestId('area').element()
    await expect.poll(() => area.querySelector('[data-murasaki-track="v"]')).not.toBeNull()
    const track = area.querySelector<HTMLElement>('[data-murasaki-track="v"]')!
    track.querySelector<HTMLElement>('[data-murasaki-thumb]')!.style.visibility = 'hidden'
    Object.assign(track.style, {
      width: '16px',
      height: '32px',
      transform: `scale(${scale})`,
      transformOrigin: 'top left',
    })

    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 2
    const context = canvas.getContext('2d')!
    context.fillStyle = '#d8d5ec'
    context.fillRect(0, 0, 2, 2)
    context.fillStyle = '#aea8d9'
    context.fillRect(1, 0, 1, 1)
    context.fillRect(0, 1, 1, 1)

    const actual = await screenshotPixels(await page.elementLocator(track).screenshot({ save: false }))
    const overlay = document.createElement('div')
    Object.assign(overlay.style, {
      position: 'absolute',
      inset: '0',
      backgroundImage: `url("${canvas.toDataURL()}")`,
      backgroundSize: '2px 2px',
      imageRendering: 'pixelated',
    })
    track.appendChild(overlay)
    const reference = await screenshotPixels(await page.elementLocator(track).screenshot({ save: false }))
    expect([actual.width, actual.height]).toEqual([reference.width, reference.height])
    const meanDifference = actual.data.reduce((sum, value, index) => sum + Math.abs(value - reference.data[index]!), 0) / actual.data.length
    expect(meanDifference).toBeLessThan(3)
  })

  it.each([
    ['ScrollArea', ScrollArea],
    ['ScrollAreaLegacy', ScrollAreaLegacy],
    ['FieldPanel', FieldPanel],
  ])('keeps %s text and both scrollbars inside the inset frame', async (_name, Component) => {
    const screen = await render(
      <Component data-testid="frame" className="h-25 w-50 bg-(--window) shadow-(--shadow-border-field)">
        <div className="h-75 w-100">
          <span data-testid="row" className="block leading-[20px]">Item 01</span>
        </div>
      </Component>,
    )
    const frame = screen.getByTestId('frame').element()
    await expect.poll(() => {
      const bar = frame.querySelector<HTMLElement>('[data-murasaki-hbar]')
      return bar && getComputedStyle(bar).display !== 'none'
    }).toBe(true)
    const viewport = frame.querySelector<HTMLElement>('[data-murasaki-scrollbar-id]')!
    const vertical = frame.querySelector<HTMLElement>('[data-murasaki-vbar]')!
    const horizontal = frame.querySelector<HTMLElement>('[data-murasaki-hbar]')!
    const corner = frame.querySelector<HTMLElement>('[data-murasaki-corner]')!
    const frameRect = frame.getBoundingClientRect()
    const viewportRect = viewport.getBoundingClientRect()
    const verticalRect = vertical.getBoundingClientRect()
    const horizontalRect = horizontal.getBoundingClientRect()
    const cornerRect = corner.getBoundingClientRect()
    expect(viewportRect.top).toBeGreaterThanOrEqual(frameRect.top + 2)
    expect(viewportRect.left).toBeGreaterThanOrEqual(frameRect.left + 2)
    expect(verticalRect.top).toBeGreaterThanOrEqual(frameRect.top + 2)
    expect(verticalRect.right).toBeLessThanOrEqual(frameRect.right - 2)
    expect(horizontalRect.left).toBeGreaterThanOrEqual(frameRect.left + 2)
    expect(horizontalRect.bottom).toBeLessThanOrEqual(frameRect.bottom - 2)
    expect(cornerRect.right).toBeLessThanOrEqual(frameRect.right - 2)
    expect(cornerRect.bottom).toBeLessThanOrEqual(frameRect.bottom - 2)
    viewport.scrollTop = 12
    await expect.poll(() => viewport.scrollTop).toBe(12)
    expect(screen.getByTestId('row').element().getBoundingClientRect().top).toBeLessThan(viewportRect.top)
    const hit = document.elementFromPoint(frameRect.left + 1, frameRect.top + 1)
    expect(viewport.contains(hit)).toBe(false)
  })

  it('clips scrolling content before the scrollbar tracks', async () => {
    const screen = await render(
      <ScrollArea data-testid="scroll-area" className="h-25 w-50">
        <div style={{ height: 300, width: 400 }}>Overflowing content</div>
      </ScrollArea>,
    )
    const outer = screen.getByTestId('scroll-area').element()
    await expect.poll(() => outer.querySelector('[data-murasaki-corner]')).not.toBeNull()
    const viewport = outer.firstElementChild!.firstElementChild as HTMLElement
    const vertical = outer.querySelector<HTMLElement>('[data-murasaki-vbar]')!
    const horizontal = outer.querySelector<HTMLElement>('[data-murasaki-hbar]')!

    expect(viewport.getBoundingClientRect().right).toBe(vertical.getBoundingClientRect().left)
    expect(viewport.getBoundingClientRect().bottom).toBe(horizontal.getBoundingClientRect().top)
    viewport.scrollTo(100, 100)
    await expect.poll(() => viewport.scrollLeft).toBe(100)
    await expect.poll(() => viewport.scrollTop).toBe(100)
    viewport.scrollTo(0, 0)
    await page.elementLocator(outer.querySelector('[data-murasaki-btn="down"]')!).click()
    await expect.poll(() => viewport.scrollTop).toBeGreaterThan(0)
    await page.elementLocator(outer.querySelector('[data-murasaki-btn="right"]')!).click()
    await expect.poll(() => viewport.scrollLeft).toBeGreaterThan(0)
    const previousTop = viewport.scrollTop
    await page.elementLocator(vertical).wheel({
      delta: { y: 30 },
    })
    await expect.poll(() => viewport.scrollTop).toBeGreaterThan(previousTop)
    viewport.scrollTo(viewport.scrollWidth, viewport.scrollHeight)
    await expect.poll(() => viewport.scrollTop).toBe(viewport.scrollHeight - viewport.clientHeight)
    await expect.poll(() => viewport.scrollLeft).toBe(viewport.scrollWidth - viewport.clientWidth)
  })

  it.each([
    ['vertical', 100, 300],
    ['horizontal', 400, 50],
  ])('only reserves space for the %s scrollbar', async (axis, width, height) => {
    const screen = await render(
      <ScrollArea data-testid="scroll-area" className="h-25 w-50">
        <div style={{ width, height }} />
      </ScrollArea>,
    )
    const outer = screen.getByTestId('scroll-area').element()
    await expect.poll(() => outer.querySelector(`[data-murasaki-${axis === 'vertical'
      ? 'v'
      : 'h'}bar]`)).not.toBeNull()
    const viewport = outer.firstElementChild!.firstElementChild as HTMLElement
    const rootRect = outer.getBoundingClientRect()
    const viewportRect = viewport.getBoundingClientRect()
    expect(viewportRect.width).toBe(rootRect.width - 4 - (axis === 'vertical'
      ? 16
      : 0))
    expect(viewportRect.height).toBe(rootRect.height - 4 - (axis === 'horizontal'
      ? 17
      : 0))
    expect(outer.querySelector(`[data-murasaki-${axis === 'vertical'
      ? 'h'
      : 'v'}bar]`)).toBeNull()
  })

  it.each([
    [
      'ScrollArea',
      ScrollArea,
      'windows-98',
      'shadow-(--shadow-border-field)',
    ],
    [
      'ScrollArea with a themed sunken shadow',
      ScrollArea,
      'slate',
      'shadow-(--shadow-sunken)',
    ],
    [
      'ScrollAreaLegacy',
      ScrollAreaLegacy,
      'windows-98',
      'shadow-(--shadow-border-field)',
    ],
    [
      'FieldPanel',
      FieldPanel,
      'windows-98',
      '',
    ],
  ])('keeps the %s inset frame visible after scrolling', async (_name, Component, theme, shadow) => {
    const screen = await render(
      <Component
        data-testid="scroll-area"
        data-theme={theme}
        className={`h-25 w-50 bg-(--window) ${shadow}`}
      >
        <div className="h-75 w-100 bg-red-500">
          <span data-testid="scrolled-row" className="ml-27.5 block whitespace-nowrap leading-[20px]">Item 01</span>
        </div>
      </Component>,
    )
    const area = screen.getByTestId('scroll-area')
    const outer = area.element()
    await expect.poll(() => outer.querySelector('[data-murasaki-corner]')).not.toBeNull()
    const viewport = outer.querySelector<HTMLElement>('[data-murasaki-scrollbar-id]')!
    viewport.scrollTo(100, 8)
    await expect.poll(() => viewport.scrollTop).toBe(8)
    expect(screen.getByTestId('scrolled-row').element().getBoundingClientRect().top).toBeLessThan(viewport.getBoundingClientRect().top)

    const children = Array.from(outer.children) as HTMLElement[]
    children.forEach(child => child.style.visibility = 'hidden')
    const reference = await screenshotPixels(await area.screenshot({ save: false }))
    children.forEach(child => child.style.visibility = '')
    const scrolled = await screenshotPixels(await area.screenshot({ save: false }))
    const x = Math.floor(reference.width / 4)
    const y = Math.floor(reference.height / 4)
    for (const [px, py] of [
      [x, 0],
      [0, y],
      [reference.width - 1, y],
      [x, reference.height - 1],
    ]) {
      const actual = pixel(scrolled, px, py)
      const expected = pixel(reference, px, py)
      actual.forEach((value, index) => expect(Math.abs(value - expected[index]!)).toBeLessThanOrEqual(24))
    }
    for (let px = 0; px < reference.width; px++) {
      const actual = pixel(scrolled, px, 0)
      const expected = pixel(reference, px, 0)
      actual.forEach((value, index) => expect(Math.abs(value - expected[index]!)).toBeLessThanOrEqual(24))
    }
  })

  it('allows a borderless area to use the full space', async () => {
    const screen = await render(
      <ScrollArea data-testid="scroll-area" className="h-25 w-50 p-0">
        <div>Content</div>
      </ScrollArea>,
    )
    const outer = screen.getByTestId('scroll-area').element()
    const viewport = outer.firstElementChild!.firstElementChild as HTMLElement
    expect(getComputedStyle(outer).boxShadow).toBe('none')
    expect(viewport.getBoundingClientRect().width).toBe(outer.getBoundingClientRect().width)
    expect(viewport.getBoundingClientRect().height).toBe(outer.getBoundingClientRect().height)
  })

  it('respects custom padding for a thicker inset shadow', async () => {
    const screen = await render(
      <ScrollArea
        data-testid="scroll-area"
        className="h-25 w-50 p-1"
        style={{ boxShadow: 'inset 0 0 0 4px black' }}
      >
        <div className="h-75 w-100">Item 01</div>
      </ScrollArea>,
    )
    const outer = screen.getByTestId('scroll-area').element()
    await expect.poll(() => outer.querySelector('[data-murasaki-corner]')).not.toBeNull()
    const rootRect = outer.getBoundingClientRect()
    const viewportRect = outer.querySelector<HTMLElement>('[data-murasaki-scrollbar-id]')!.getBoundingClientRect()
    const barRect = outer.querySelector<HTMLElement>('[data-murasaki-vbar]')!.getBoundingClientRect()
    expect(viewportRect.top).toBe(rootRect.top + 4)
    expect(viewportRect.left).toBe(rootRect.left + 4)
    expect(barRect.right).toBe(rootRect.right - 4)
  })
})

describe('scroll-area-legacy', () => {
  it('renders children content', async () => {
    const screen = await render(
      <ScrollAreaLegacy className="h-25 w-50">
        <p>Legacy content</p>
      </ScrollAreaLegacy>,
    )
    await expect.element(screen.getByText('Legacy content')).toBeInTheDocument()
  })

  it('renders a viewport div with overflow-auto', async () => {
    const screen = await render(
      <ScrollAreaLegacy data-testid="scroll-area-legacy" className="h-25 w-50">
        <p>Content</p>
      </ScrollAreaLegacy>,
    )
    const outer = screen.getByTestId('scroll-area-legacy').element()
    expect(outer.className).toContain('relative')
    const viewport = outer.firstElementChild!.firstElementChild as HTMLElement
    expect(viewport.className).toContain('overflow-auto')
  })

  it('forwards custom className', async () => {
    const screen = await render(
      <ScrollAreaLegacy data-testid="scroll-area-legacy" className="my-class h-25">
        <p>Content</p>
      </ScrollAreaLegacy>,
    )
    const classes = screen.getByTestId('scroll-area-legacy').element().className
    expect(classes).toContain('my-class')
  })
})
