import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { ListBox, ListBoxItem } from '../src'

const TOPICS = [
  { value: 'start', label: 'Get Started' },
  { value: 'make', label: 'Make It Yours' },
  { value: 'try', label: 'Try the Programs' },
  { value: 'about', label: 'About Murasaki' },
  { value: 'credits', label: 'Acknowledgments' },
]

function rows(): React.ReactElement {
  return (
    <>
      {TOPICS.map(topic => (
        <ListBoxItem key={topic.value} value={topic.value}>{topic.label}</ListBoxItem>
      ))}
    </>
  )
}

function ControlledListBox({
  onValueChange,
  onActivate,
}: {
  onValueChange?: (value: string) => void
  onActivate?: (value: string) => void
}): React.ReactElement {
  const [value, setValue] = useState('start')
  return (
    <ListBox
      ariaLabel="Choose a topic"
      value={value}
      onActivate={onActivate}
      onValueChange={(next) => {
        setValue(next)
        onValueChange?.(next)
      }}
      className="h-24 w-56"
    >
      {rows()}
    </ListBox>
  )
}

describe('list-box', () => {
  it('renders a listbox of options with the selected one marked', async () => {
    const screen = await render(<ControlledListBox />)

    await expect.element(screen.getByRole('listbox', { name: 'Choose a topic' })).toBeInTheDocument()
    expect(screen.container.querySelectorAll('[role="option"]')).toHaveLength(TOPICS.length)
    await expect.element(screen.getByRole('option', { name: 'Get Started' })).toHaveAttribute('aria-selected', 'true')
    await expect.element(screen.getByRole('option', { name: 'About Murasaki' })).toHaveAttribute('aria-selected', 'false')
  })

  it('takes its accessible name from ariaLabelledBy when an external label is used', async () => {
    const screen = await render(
      <>
        <span id="topic-label">Topic</span>
        <ListBox ariaLabelledBy="topic-label" defaultValue="a" className="h-24 w-56">
          <ListBoxItem value="a">Alpha</ListBoxItem>
        </ListBox>
      </>,
    )

    await expect.element(screen.getByRole('listbox', { name: 'Topic' })).toBeInTheDocument()
  })

  it('selects a row on click and reports the new value', async () => {
    const onValueChange = vi.fn()
    const screen = await render(<ControlledListBox onValueChange={onValueChange} />)

    await screen.getByRole('option', { name: 'About Murasaki' }).click()

    expect(onValueChange).toHaveBeenCalledWith('about')
    await expect.element(screen.getByRole('option', { name: 'About Murasaki' })).toHaveAttribute('aria-selected', 'true')
    await expect.element(screen.getByRole('option', { name: 'Get Started' })).toHaveAttribute('aria-selected', 'false')
  })

  it('keeps activation separate from selection', async () => {
    const onValueChange = vi.fn()
    const onActivate = vi.fn()
    const screen = await render(<ControlledListBox onActivate={onActivate} onValueChange={onValueChange} />)
    const option = screen.getByRole('option', { name: 'Try the Programs' })

    await option.click()
    expect(onValueChange).toHaveBeenCalledWith('try')
    expect(onActivate).not.toHaveBeenCalled()

    await userEvent.dblClick(option.element())
    expect(onActivate).toHaveBeenCalledWith('try')
  })

  it('moves focus and selection with the arrow keys and stops at the ends', async () => {
    const onValueChange = vi.fn()
    const screen = await render(<ControlledListBox onValueChange={onValueChange} />)
    const first = screen.getByRole('option', { name: 'Get Started' }).element() as HTMLElement

    first.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(screen.getByRole('option', { name: 'Make It Yours' }).element())
    expect(onValueChange).toHaveBeenLastCalledWith('make')

    await userEvent.keyboard('{ArrowUp}{ArrowUp}')
    expect(document.activeElement).toBe(first)
    expect(onValueChange).toHaveBeenLastCalledWith('start')

    await userEvent.keyboard('{ArrowUp}')
    expect(document.activeElement).toBe(first)
  })

  it('jumps to the first and last enabled row with Home and End', async () => {
    const screen = await render(<ControlledListBox />)
    const first = screen.getByRole('option', { name: 'Get Started' }).element() as HTMLElement

    first.focus()
    await userEvent.keyboard('{End}')
    expect(document.activeElement).toBe(screen.getByRole('option', { name: 'Acknowledgments' }).element())

    await userEvent.keyboard('{Home}')
    expect(document.activeElement).toBe(first)
  })

  it('activates the focused row with Enter', async () => {
    const onActivate = vi.fn()
    const screen = await render(<ControlledListBox onActivate={onActivate} />)
    const option = screen.getByRole('option', { name: 'Make It Yours' }).element() as HTMLElement

    option.focus()
    await userEvent.keyboard('{Enter}')

    expect(onActivate).toHaveBeenCalledWith('make')
  })

  it('skips disabled rows and refuses to select them', async () => {
    const onValueChange = vi.fn()
    const screen = await render(
      <ListBox ariaLabel="Choose a topic" defaultValue="a" onValueChange={onValueChange} className="h-24 w-56">
        <ListBoxItem value="a">Alpha</ListBoxItem>
        <ListBoxItem value="b" disabled>Bravo</ListBoxItem>
        <ListBoxItem value="c">Charlie</ListBoxItem>
      </ListBox>,
    )
    const alpha = screen.getByRole('option', { name: 'Alpha' })
    const bravo = screen.getByRole('option', { name: 'Bravo' })

    await expect.element(bravo).toHaveAttribute('aria-disabled', 'true')
    ;(bravo.element() as HTMLElement).click()
    expect(onValueChange).not.toHaveBeenCalled()

    ;(alpha.element() as HTMLElement).focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(screen.getByRole('option', { name: 'Charlie' }).element())
    expect(onValueChange).toHaveBeenLastCalledWith('c')
  })

  it('keeps a single tab stop on the selected row', async () => {
    const screen = await render(<ControlledListBox />)
    const options = Array.from(screen.container.querySelectorAll<HTMLElement>('[role="option"]'))

    await vi.waitFor(() => {
      expect(options.filter(option => option.tabIndex === 0)).toHaveLength(1)
    })
    expect(options[0]?.tabIndex).toBe(0)
  })

  it('gives the first enabled row the tab stop when nothing is selected', async () => {
    const screen = await render(
      <ListBox ariaLabel="Commands" selectionMode="none" className="h-24 w-56">
        <ListBoxItem value="a">Alpha</ListBoxItem>
        <ListBoxItem value="b">Bravo</ListBoxItem>
      </ListBox>,
    )
    const options = Array.from(screen.container.querySelectorAll<HTMLElement>('[role="option"]'))

    await vi.waitFor(() => {
      expect(options.filter(option => option.tabIndex === 0)).toHaveLength(1)
    })
    expect(options[0]?.tabIndex).toBe(0)
  })

  it('never reports a selection in selectionMode="none" but still activates', async () => {
    const onValueChange = vi.fn()
    const onActivate = vi.fn()
    const screen = await render(
      <ListBox
        ariaLabel="Commands"
        selectionMode="none"
        onActivate={onActivate}
        onValueChange={onValueChange}
        className="h-24 w-56"
      >
        <ListBoxItem value="a">Alpha</ListBoxItem>
        <ListBoxItem value="b">Bravo</ListBoxItem>
      </ListBox>,
    )

    const bravo = screen.getByRole('option', { name: 'Bravo' })
    await bravo.click()
    expect(onValueChange).not.toHaveBeenCalled()
    await expect.element(bravo).toHaveAttribute('aria-selected', 'false')

    await userEvent.dblClick(bravo.element())
    expect(onActivate).toHaveBeenCalledWith('b')
  })

  it('moves focus to the row matching typed characters', async () => {
    const screen = await render(<ControlledListBox />)
    const first = screen.getByRole('option', { name: 'Get Started' }).element() as HTMLElement

    first.focus()
    await userEvent.keyboard('a')

    expect(document.activeElement).toBe(screen.getByRole('option', { name: 'About Murasaki' }).element())
  })

  it('renders the themed scrollbar when the rows overflow', async () => {
    const screen = await render(
      <ListBox ariaLabel="Many rows" defaultValue="row-1" className="h-16 w-40">
        {Array.from({ length: 20 }, (_, index) => (
          <ListBoxItem key={index} value={`row-${index + 1}`}>{`Row ${index + 1}`}</ListBoxItem>
        ))}
      </ListBox>,
    )

    await vi.waitFor(() => {
      const vBar = screen.container.querySelector<HTMLElement>('[data-murasaki-vbar]')
      expect(vBar).not.toBeNull()
      expect(getComputedStyle(vBar!).display).toBe('block')
    })
  })

  it('preserves selection when the scrollbar is clicked', async () => {
    const screen = await render(
      <ListBox ariaLabel="Many rows" defaultValue="row-1" className="h-16 w-40">
        {Array.from({ length: 20 }, (_, index) => (
          <ListBoxItem key={index} value={`row-${index + 1}`}>{`Row ${index + 1}`}</ListBoxItem>
        ))}
      </ListBox>,
    )
    const selected = screen.getByRole('option', { name: 'Row 1', exact: true })
    const track = screen.container.querySelector<HTMLElement>('[data-murasaki-track="v"]')

    expect(track).not.toBeNull()
    await expect.element(selected).toHaveAttribute('aria-selected', 'true')
    track!.click()
    await expect.element(selected).toHaveAttribute('aria-selected', 'true')
  })

  it('scrolls the selected row into view when selection changes from outside', async () => {
    function Harness(): React.ReactElement {
      const [value, setValue] = useState('row-1')
      return (
        <>
          <button type="button" onClick={() => setValue('row-20')}>Pick last</button>
          <ListBox ariaLabel="Many rows" value={value} onValueChange={setValue} className="h-16 w-40">
            {Array.from({ length: 20 }, (_, index) => (
              <ListBoxItem key={index} value={`row-${index + 1}`}>{`Row ${index + 1}`}</ListBoxItem>
            ))}
          </ListBox>
        </>
      )
    }

    const screen = await render(<Harness />)
    const viewport = screen.container.querySelector<HTMLElement>('[role="listbox"]')!.parentElement!

    await userEvent.click(screen.getByRole('button', { name: 'Pick last' }))

    await vi.waitFor(() => {
      expect(viewport.scrollTop).toBeGreaterThan(0)
    })
    await expect.element(screen.getByRole('option', { name: 'Row 20' })).toHaveAttribute('aria-selected', 'true')
  })

  it('disables every row and stops selection when disabled', async () => {
    const onValueChange = vi.fn()
    const screen = await render(
      <ListBox ariaLabel="Choose a topic" disabled defaultValue="a" onValueChange={onValueChange} className="h-24 w-56">
        <ListBoxItem value="a">Alpha</ListBoxItem>
        <ListBoxItem value="b">Bravo</ListBoxItem>
      </ListBox>,
    )

    await expect.element(screen.getByRole('listbox')).toHaveAttribute('aria-disabled', 'true')
    ;(screen.getByRole('option', { name: 'Bravo' }).element() as HTMLElement).click()
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('paints the selected row with the theme highlight pair', async () => {
    const screen = await render(
      <div style={{ '--hilight': '#123456', '--hilight-text': '#ffffff' } as React.CSSProperties}>
        <ControlledListBox />
      </div>,
    )
    const selected = screen.getByRole('option', { name: 'Get Started' }).element()

    expect(getComputedStyle(selected).backgroundColor).toBe('rgb(18, 52, 86)')
    expect(getComputedStyle(selected).color).toBe('rgb(255, 255, 255)')
  })

  it('clears an uncontrolled selection when the blank area is clicked', async () => {
    const screen = await render(
      <ListBox ariaLabel="Choose a topic" defaultValue="a" className="h-24 w-56">
        <ListBoxItem value="a">Alpha</ListBoxItem>
      </ListBox>,
    )
    const listbox = screen.getByRole('listbox').element()

    await expect.element(screen.getByRole('option', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'true')
    ;(listbox as HTMLElement).click()
    await expect.element(screen.getByRole('option', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'false')
  })
})
