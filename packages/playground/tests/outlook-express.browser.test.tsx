import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { OutlookExpress } from '../src/directory/apps/outlook-express'
import '../src/style.css'

vi.mock('../src/contexts/process/hooks', () => ({
  useProcess: () => ({ isActive: true }),
  useProcessActions: () => ({
    close: vi.fn(),
  }),
}))

afterEach(() => {
  vi.unstubAllGlobals()
})

const widget = vi.hoisted(() => ({
  callback: (_token: string) => {},
  ready: false,
  reset: vi.fn(),
}))
beforeEach(() => {
  widget.ready = false
  widget.reset.mockClear()
  vi.stubGlobal('turnstile', {
    render: (_container: HTMLElement, options: { callback: (token: string) => void }) => {
      widget.callback = options.callback
      widget.ready = true
      return 'widget'
    },
    reset: widget.reset,
    remove: vi.fn(),
  })
})

describe('outlook express', () => {
  it('submits the reply address and message once, keeping the draft while pending', async () => {
    let finish: ((response: Response) => void) | undefined
    const fetchMock = vi.fn(() => new Promise<Response>((resolve) => {
      finish = resolve
    }))
    vi.stubGlobal('fetch', fetchMock)
    const screen = await render(<OutlookExpress windowId="test" />)
    await userEvent.fill(screen.getByRole('textbox', { name: 'Reply To' }), 'visitor@example.com')
    await userEvent.fill(screen.getByRole('textbox', { name: 'Subject' }), 'Hello')
    await userEvent.fill(screen.getByRole('textbox', { name: 'Message body' }), 'Message')
    await vi.waitFor(() => expect(widget.ready).toBe(true))
    widget.callback('verification-token')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))

    await expect.element(screen.getByRole('button', { name: 'Send' })).toBeDisabled()
    await expect.element(screen.getByRole('textbox', { name: 'Message body' })).toHaveAttribute('readonly')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0]?.[0]).toContain('/api/community/mail')
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
      replyTo: 'visitor@example.com',
      subject: 'Hello',
      body: 'Message',
      turnstileToken: 'verification-token',
    })
    finish?.(Response.json({ ok: true }, { status: 202 }))
    await expect.element(screen.getByRole('status')).toHaveTextContent('Message submitted.')
    await expect.element(screen.getByRole('textbox', { name: 'Message body' })).toHaveValue('Message')
    expect(widget.reset).toHaveBeenCalledWith('widget')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await expect.element(screen.getByRole('status')).toHaveTextContent('Complete the verification before sending.')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('shows errors and preserves the message for retry', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ error: 'limit' }, { status: 429 })))
    const screen = await render(<OutlookExpress windowId="test" />)
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await expect.element(screen.getByRole('status')).toHaveTextContent('Enter your email address and a message.')
    await userEvent.fill(screen.getByRole('textbox', { name: 'Reply To' }), 'visitor@example.com')
    await userEvent.fill(screen.getByRole('textbox', { name: 'Message body' }), 'Please retry')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await expect.element(screen.getByRole('status')).toHaveTextContent('Complete the verification before sending.')
    await vi.waitFor(() => expect(widget.ready).toBe(true))
    widget.callback('verification-token')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await expect.element(screen.getByRole('status')).toHaveTextContent('Mail limit reached.')
    await expect.element(screen.getByRole('textbox', { name: 'Message body' })).toHaveValue('Please retry')
    await expect.element(screen.getByRole('button', { name: 'Send' })).toBeEnabled()
    expect(widget.reset).toHaveBeenCalledWith('widget')
  })
})
