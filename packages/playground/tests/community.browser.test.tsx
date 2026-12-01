import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { Community } from '../src/directory/apps/community/community'
import '../src/style.css'

afterEach(() => {
  vi.unstubAllGlobals()
})

function guestbookResponse(page: number, totalPages = 10): Response {
  return Response.json({
    entries: [
      {
        id: page,
        name: 'Guest',
        comment: `Message ${page}`,
        create_at: '2026-01-01T00:00:00Z',
      },
    ],
    totalPages,
  })
}

describe('community', () => {
  it('renders compact formatting buttons with their matching text styles', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => guestbookResponse(1, 1)))
    const screen = await render(<Community />)

    await expect.element(screen.getByText('Message 1')).toBeVisible()

    const pageButton = screen.container.querySelector<HTMLButtonElement>('button[aria-label="Page 1"]')!
    const formattingButtons = [
      ['Bold', 'strong', 'B'],
      ['Italic', 'em', 'I'],
      ['Underline', '[data-underline-label]', 'U'],
    ] as const

    for (const [label, element, text] of formattingButtons) {
      const button = screen.container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!
      const styledText = button.querySelector<HTMLElement>(element)!
      expect(button.className).toContain('min-w-6 px-1')
      expect(button.getBoundingClientRect().width).toBe(pageButton.getBoundingClientRect().width)
      expect(styledText.textContent).toBe(text)
      if (label === 'Bold')
        expect(getComputedStyle(styledText).fontWeight).toBe('700')
      if (label === 'Italic')
        expect(getComputedStyle(styledText).fontStyle).toBe('italic')
      if (label === 'Underline') {
        const underlineRule = button.querySelector<HTMLElement>('[data-underline-rule]')!
        const labelRect = styledText.getBoundingClientRect()
        const ruleRect = underlineRule.getBoundingClientRect()
        const centerOffset = ruleRect.left + ruleRect.width / 2 - (labelRect.left + labelRect.width / 2)
        expect(centerOffset).toBeCloseTo(-1, 1)
        expect(ruleRect.bottom).toBeCloseTo(labelRect.bottom, 1)
        expect(getComputedStyle(underlineRule).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
      }
    }
  })

  it('navigates directly between guestbook pages and shows the selected page', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const page = Number(new URL(String(input), location.origin).searchParams.get('page'))
      return guestbookResponse(page)
    })
    vi.stubGlobal('fetch', fetchMock)
    const screen = await render(<Community />)

    await expect.element(screen.getByText('Message 1')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }))
    await expect.element(screen.getByText('Message 3')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Older' }))
    await expect.element(screen.getByText('Message 4')).toBeVisible()
    expect(screen.container.querySelector('[aria-current="page"]')?.getAttribute('aria-label')).toBe('Page 4')
    await userEvent.click(screen.getByRole('button', { name: 'Page 10' }))
    await expect.element(screen.getByText('Message 10')).toBeVisible()
    await expect.element(screen.getByRole('button', { name: 'Older' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Newer' }))
    await expect.element(screen.getByText('Message 9')).toBeVisible()
    expect(fetchMock).toHaveBeenCalledTimes(5)
  })

  it('does not show stale results when pages load out of order', async () => {
    let finishPage3: (() => void) | undefined
    vi.stubGlobal('fetch', vi.fn((input: RequestInfo | URL) => {
      const page = Number(new URL(String(input), location.origin).searchParams.get('page'))
      if (page === 3) {
        return new Promise<Response>((resolve) => {
          finishPage3 = () => resolve(guestbookResponse(3))
        })
      }
      return Promise.resolve(guestbookResponse(page))
    }))
    const screen = await render(<Community />)
    await expect.element(screen.getByText('Message 1')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }))
    await expect.element(screen.getByText('Loading messages...')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Page 10' }))
    await expect.element(screen.getByText('Message 10')).toBeVisible()
    await vi.waitFor(() => expect(finishPage3).toBeDefined())
    finishPage3?.()
    await expect.element(screen.getByText('Message 10')).toBeVisible()
    expect(screen.container.textContent).not.toContain('Message 3')
  })

  it('focuses chat on entry and keeps focus through a streamed reply', async () => {
    let finishReply: (() => void) | undefined
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).includes('/guestbook'))
        return guestbookResponse(1, 1)
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          finishReply = () => {
            controller.enqueue(new TextEncoder().encode('data: {"choices":[{"delta":{"content":"Hello!"}}]}\n\ndata: [DONE]\n\n'))
            controller.close()
          }
        },
      })
      return new Response(stream)
    }))
    const screen = await render(<Community />)
    await userEvent.click(screen.getByRole('tab', { name: 'Chatbot' }))
    const input = screen.getByRole('textbox', { name: 'Chat message' })
    await expect.poll(() => document.activeElement?.getAttribute('aria-label')).toBe('Chat message')
    await userEvent.fill(input, 'Hi')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await expect.element(input).toHaveAttribute('readonly')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Chat message')
    await vi.waitFor(() => expect(finishReply).toBeDefined())
    finishReply?.()
    await expect.element(screen.getByText('Hello!')).toBeVisible()
    await expect.poll(() => input.element().hasAttribute('readonly')).toBe(false)
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Chat message')
    await userEvent.click(screen.getByRole('tab', { name: 'Guestbook' }))
    await userEvent.click(screen.getByRole('tab', { name: 'Chatbot' }))
    await expect.poll(() => document.activeElement?.getAttribute('aria-label')).toBe('Chat message')
  })

  it('does not steal focus when a reply finishes after leaving chat', async () => {
    let finishReply: (() => void) | undefined
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).includes('/guestbook'))
        return guestbookResponse(1, 1)
      return new Response(new ReadableStream<Uint8Array>({
        start(controller) {
          finishReply = () => {
            controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'))
            controller.close()
          }
        },
      }))
    }))
    const screen = await render(<Community />)
    await userEvent.click(screen.getByRole('tab', { name: 'Chatbot' }))
    await userEvent.fill(screen.getByRole('textbox', { name: 'Chat message' }), 'Hi')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await userEvent.click(screen.getByRole('tab', { name: 'Guestbook' }))
    const name = screen.getByRole('textbox', { name: 'Your name' })
    await userEvent.click(name)
    await vi.waitFor(() => expect(finishReply).toBeDefined())
    finishReply?.()
    await expect.poll(() => screen.container.querySelector('[aria-label="Chat message"]')?.hasAttribute('readonly')).toBe(false)
    expect(document.activeElement).toBe(name.element())
  })
})
