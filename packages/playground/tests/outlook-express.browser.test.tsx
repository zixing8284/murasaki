import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { OutlookExpress } from '../src/directory/apps/outlook-express'
import { ShellInputProvider } from '../src/shell/input/shell-input'
import '../src/style.css'

vi.mock('../src/contexts/process/hooks', () => ({
  useProcess: () => ({
    isActive: true,
    process: { minimized: false },
  }),
  useProcesses: () => ({ processes: {}, container: document.body }),
  useProcessActions: () => ({
    activate: vi.fn(),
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

async function renderOutlook() {
  return render(
    <ShellInputProvider rootElement={document.body}>
      <OutlookExpress windowId="test" />
    </ShellInputProvider>,
  )
}

describe('outlook express', () => {
  it('submits the reply address and message once, keeping the draft while pending', async () => {
    let finish: ((response: Response) => void) | undefined
    const fetchMock = vi.fn(() => new Promise<Response>((resolve) => {
      finish = resolve
    }))
    vi.stubGlobal('fetch', fetchMock)
    const screen = await renderOutlook()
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
    const dialog = page.getByRole('dialog', { name: 'Outlook Express' })
    await expect.element(dialog).toHaveTextContent('Your message was submitted. Delivery is not guaranteed.')
    expect(document.querySelector('[role="dialog"] img')?.getAttribute('src')).toBe('/icons/msg-checked-32.png')
    expect(screen.container.querySelector('[inert]')).not.toBeNull()
    await expect.element(dialog.getByRole('button', { name: 'OK' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect.element(screen.getByRole('status')).toHaveTextContent('Message submitted.')
    await expect.element(screen.getByRole('textbox', { name: 'Message body' })).toHaveValue('Message')
    expect(widget.reset).toHaveBeenCalledWith('widget')
    await expect.element(screen.getByRole('button', { name: 'Send' })).toHaveFocus()
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await expect.element(page.getByRole('dialog', { name: 'Outlook Express' })).toHaveTextContent('Complete the verification before sending.')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('shows errors and preserves the message for retry', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ error: 'limit' }, { status: 429 })))
    const screen = await renderOutlook()
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await expect.element(page.getByRole('dialog', { name: 'Outlook Express' })).toHaveTextContent('Enter your email address and a message.')
    await userEvent.keyboard('{Escape}')
    await userEvent.fill(screen.getByRole('textbox', { name: 'Reply To' }), 'visitor@example.com')
    await userEvent.fill(screen.getByRole('textbox', { name: 'Message body' }), 'Please retry')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await expect.element(page.getByRole('dialog', { name: 'Outlook Express' })).toHaveTextContent('Complete the verification before sending.')
    await userEvent.click(page.getByRole('button', { name: 'OK' }))
    await vi.waitFor(() => expect(widget.ready).toBe(true))
    widget.callback('verification-token')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    const dialog = page.getByRole('dialog', { name: 'Outlook Express' })
    await expect.element(dialog).toHaveTextContent('Mail limit reached. Please try again later.')
    expect(document.querySelector('[role="dialog"] img')?.getAttribute('src')).toBe('/icons/msg-error-32.png')
    await userEvent.click(dialog.getByRole('button', { name: 'OK' }))
    await expect.element(screen.getByRole('status')).toHaveTextContent('Mail limit reached.')
    await expect.element(screen.getByRole('textbox', { name: 'Message body' })).toHaveValue('Please retry')
    await expect.element(screen.getByRole('button', { name: 'Send' })).toBeEnabled()
    expect(widget.reset).toHaveBeenCalledWith('widget')
  })

  it('shows a connection error when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new Error('offline')
    }))
    const screen = await renderOutlook()
    await userEvent.fill(screen.getByRole('textbox', { name: 'Reply To' }), 'visitor@example.com')
    await userEvent.fill(screen.getByRole('textbox', { name: 'Message body' }), 'Please retry')
    await vi.waitFor(() => expect(widget.ready).toBe(true))
    widget.callback('verification-token')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await expect.element(page.getByRole('dialog', { name: 'Outlook Express' })).toHaveTextContent('Could not send. Check your connection and try again.')
    await userEvent.keyboard('{Escape}')
    await expect.element(screen.getByRole('textbox', { name: 'Message body' })).toHaveValue('Please retry')
  })

  it.each([
    [400, 'Check your email address and message.'],
    [403, 'Verification failed. Please try again.'],
    [502, 'Could not send. Please try again later.'],
  ])('shows a useful error for HTTP %i', async (status, message) => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ error: 'failed' }, { status })))
    const screen = await renderOutlook()
    await userEvent.fill(screen.getByRole('textbox', { name: 'Reply To' }), 'visitor@example.com')
    await userEvent.fill(screen.getByRole('textbox', { name: 'Message body' }), 'Please retry')
    await vi.waitFor(() => expect(widget.ready).toBe(true))
    widget.callback('verification-token')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    const dialog = page.getByRole('dialog', { name: 'Outlook Express' })
    await expect.element(dialog).toHaveTextContent(message)
    await userEvent.click(dialog.getByRole('button', { name: 'Close' }))
    await expect.element(screen.getByRole('textbox', { name: 'Message body' })).toHaveValue('Please retry')
  })
})
