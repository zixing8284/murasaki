import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { TaskbarQuickLaunch } from '../src'

const iconSrc = 'data:image/gif;base64,R0lGODlhEAAQAPAAAP///wAAACH5BAAAAAAALAAAAAAQABAAAAIhjI+py+0Po5y02ouz3rz7D4biSJbmiaaqKq6H2mJLAQA7'

const icons = [
  { src: `${iconSrc}#docs`, alt: 'Docs', title: 'Docs' },
  { src: `${iconSrc}#paint`, alt: 'Paint', title: 'Paint' },
  { src: `${iconSrc}#media`, alt: 'Media', title: 'Media' },
]

function queryIcon(container: HTMLElement, alt: string): HTMLImageElement | null {
  return container.querySelector(`img[alt="${alt}"]`)
}

describe('taskbar quick launch', () => {
  it('shows the default visible icon count', async () => {
    const screen = await render(<TaskbarQuickLaunch icons={icons} />)

    expect(queryIcon(screen.container, 'Docs')).not.toBeNull()
    expect(queryIcon(screen.container, 'Paint')).not.toBeNull()
    expect(queryIcon(screen.container, 'Media')).toBeNull()
  })

  it('reflects controlled visibleCount', async () => {
    const screen = await render(<TaskbarQuickLaunch icons={icons} visibleCount={1} />)

    expect(queryIcon(screen.container, 'Docs')).not.toBeNull()
    expect(queryIcon(screen.container, 'Paint')).toBeNull()
    expect(queryIcon(screen.container, 'Media')).toBeNull()
  })

  it('renders the overflow chevron as crisp, theme-colored pixels', async () => {
    const screen = await render(
      <div style={{ display: 'flex', alignItems: 'center', margin: 30 }}>
        <TaskbarQuickLaunch icons={icons} />
      </div>,
    )
    const button = screen.getByRole('button', { name: 'Show all Quick Launch icons' }).element()
    button.style.setProperty('--button-text', 'rgb(20, 80, 140)')
    button.style.backgroundColor = 'rgb(224, 224, 224)'
    const svg = button.querySelector('svg')
    if (!svg)
      throw new Error('Quick Launch chevron not found')

    const copy = svg.cloneNode(true) as SVGSVGElement
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    copy.style.color = getComputedStyle(svg).color
    const image = new Image()
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext('2d')
    if (!context)
      throw new Error('Canvas context not available')
    context.fillStyle = getComputedStyle(button).backgroundColor
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0)
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
    expect([pixels.width, pixels.height]).toEqual([6, 5])
    const rows = Array.from({ length: pixels.height }, (_, y) =>
      Array.from({ length: pixels.width }, (_, x) => {
        const color = Array.from(pixels.data.slice((y * pixels.width + x) * 4, (y * pixels.width + x) * 4 + 4))
        const foreground = color[0] === 20
        expect(color).toEqual(foreground
          ? [20, 80, 140, 255]
          : [224, 224, 224, 255])
        return foreground
          ? '#'
          : '.'
      }).join(''))
    expect(rows).toEqual([
      '#..#..',
      '.#..#.',
      '..#..#',
      '.#..#.',
      '#..#..',
    ])
  })

  it('expands hidden icons in uncontrolled mode', async () => {
    const handleVisibleCountChange = vi.fn()
    const screen = await render(
      <TaskbarQuickLaunch icons={icons} onVisibleCountChange={handleVisibleCountChange} />,
    )

    await screen.getByRole('button', { name: 'Show all Quick Launch icons' }).click()

    expect(queryIcon(screen.container, 'Media')).not.toBeNull()
    expect(handleVisibleCountChange).toHaveBeenCalledWith(3)
  })

  it('requests visible count changes without mutating controlled output', async () => {
    const handleVisibleCountChange = vi.fn()
    const screen = await render(
      <TaskbarQuickLaunch icons={icons} visibleCount={1} onVisibleCountChange={handleVisibleCountChange} />,
    )

    await screen.getByRole('button', { name: 'Show all Quick Launch icons' }).click()

    expect(handleVisibleCountChange).toHaveBeenCalledWith(3)
    expect(queryIcon(screen.container, 'Paint')).toBeNull()
  })

  it.each([1, 0.5, 2])('drags from the current divider position at scale %s', async (scale) => {
    const handleVisibleCountChange = vi.fn()
    const screen = await render(
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>
        <TaskbarQuickLaunch icons={icons} onVisibleCountChange={handleVisibleCountChange} />
      </div>,
    )
    const divider = screen.getByRole('separator').element()
    const strip = queryIcon(screen.container, 'Docs')?.closest('div')
    if (!strip)
      throw new Error('Quick Launch strip not found')
    const initialDividerLeft = divider.getBoundingClientRect().left
    const startX = initialDividerLeft + divider.getBoundingClientRect().width / 2

    divider.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, clientX: startX }))
    await expect.poll(() => divider.children.length).toBe(1)
    expect(divider.getBoundingClientRect().left).toBeCloseTo(initialDividerLeft)

    document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: startX - 2 * scale }))
    await expect.poll(() => handleVisibleCountChange.mock.calls.length).toBe(1)
    expect(strip.style.width).toBe('48px')
    expect(queryIcon(screen.container, 'Media')).toBeNull()

    document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: startX - 24 * scale }))
    await expect.poll(() => strip.style.width).toBe('24px')
    expect(queryIcon(screen.container, 'Paint')).toBeNull()

    document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: startX - 100 * scale }))
    await expect.poll(() => strip.style.width).toBe('0px')
    expect(handleVisibleCountChange).toHaveBeenLastCalledWith(0)

    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
    await expect.poll(() => divider.children.length).toBe(0)
    expect(strip.style.width).toBe('0px')
    await screen.getByRole('button', { name: 'Show all Quick Launch icons' }).click()
    expect(queryIcon(screen.container, 'Media')).not.toBeNull()
  })
})
