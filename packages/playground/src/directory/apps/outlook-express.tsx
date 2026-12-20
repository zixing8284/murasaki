import type { ReactElement } from 'react'
import type { ProcessComponentProps } from '../../contexts/process/types'
import {
  Button,
  Divider,
  MenuItem,
  TextBox,
  WindowMenuBar,
  WindowMenuBarContent,
  WindowMenuBarMenu,
  WindowMenuBarTrigger,
  WindowStatusBar,
  WindowStatusBarField,
} from '@murasaki-io/react98'
import { useRef, useState } from 'react'
import { useProcessActions } from '../../contexts/process/hooks'
import { assetPath } from '../../lib/asset-path'
import { request } from '../../lib/http'
import { ICON } from '../../lib/icons'
import { useLatest } from '../../lib/react/use-latest'
import { useMountEffect } from '../../lib/react/use-mount-effect'
import { scheduleFrame } from '../../lib/timing'
import { InactiveClickGuard } from '../../shell/window/inactive-click-guard'
import { ModalWindow } from '../../shell/window/modal-window'
import { ModalWindowHost } from '../../shell/window/modal-window-host'
import { DialogWindow } from '../shared/dialog-window'

const DEFAULT_TO = 'zixing8284@gmail.com'
const API_ORIGIN = import.meta.env.VITE_COMMUNITY_API_ORIGIN?.replace(/\/+$/, '') ?? ''
const TURNSTILE_SITE_KEY = '0x4AAAAAAGhV7jyYgKgejQ7k'

interface MailPayload {
  replyTo: string
  subject: string
  body: string
  turnstileToken: string
}

type MailOutcome = { ok: true } | { ok: false, message: string }

function mailFailureMessage(status: number): string {
  if (status === 400)
    return 'Check your email address and message.'
  if (status === 403)
    return 'Verification failed. Please try again.'
  if (status === 429)
    return 'Mail limit reached. Please try again later.'
  return 'Could not send. Please try again later.'
}

async function sendMail(payload: MailPayload): Promise<MailOutcome> {
  try {
    const response = await request(`${API_ORIGIN}/api/community/mail`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return response.ok
      ? { ok: true }
      : {
          ok: false,
          message: mailFailureMessage(response.status),
        }
  }
  catch {
    return { ok: false, message: 'Could not send. Check your connection and try again.' }
  }
}

interface TurnstileApi {
  render: (container: HTMLElement, options: {
    'sitekey': string
    'action': string
    'size': 'flexible'
    'callback': (token: string) => void
    'expired-callback': () => void
    'error-callback': () => void
  }) => string
  reset: (id: string) => void
  remove: (id: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let scriptPromise: Promise<TurnstileApi> | undefined

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile)
    return Promise.resolve(window.turnstile)
  if (!scriptPromise) {
    scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.onload = () => {
        if (window.turnstile)
          resolve(window.turnstile)
        else
          reject(new Error('Turnstile did not initialize'))
      }
      script.onerror = () => {
        script.remove()
        reject(new Error('Turnstile script failed to load'))
      }
      document.head.appendChild(script)
    }).catch((error: unknown) => {
      scriptPromise = undefined
      throw error
    })
  }
  return scriptPromise
}

function TurnstileWidget({ onToken, widgetIdRef }: {
  onToken: (token: string) => void
  widgetIdRef: React.RefObject<string | null>
}): ReactElement {
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const onTokenRef = useLatest(onToken)

  const mountWidget = (container: HTMLDivElement | null): (() => void) | undefined => {
    if (!container)
      return
    let active = true
    let api: TurnstileApi | undefined
    let id: string | undefined
    void loadTurnstile().then((loaded) => {
      if (!active)
        return
      api = loaded
      id = loaded.render(container, {
        'sitekey': TURNSTILE_SITE_KEY,
        'action': 'outlook_mail',
        'size': 'flexible',
        'callback': (token) => {
          setError(false)
          onTokenRef.current(token)
        },
        'expired-callback': () => onTokenRef.current(''),
        'error-callback': () => {
          onTokenRef.current('')
          setError(true)
        },
      })
      widgetIdRef.current = id
    }).catch((err: unknown) => {
      console.error('Unable to load Turnstile:', err)
      if (active)
        setError(true)
    })
    return () => {
      active = false
      if (api && id)
        api.remove(id)
      widgetIdRef.current = null
    }
  }

  return (
    <div className="shrink-0 bg-(--button-face) px-2 py-1">
      <div key={attempt} ref={mountWidget} />
      {error && (
        <div role="alert">
          Verification unavailable.
          {' '}
          <Button onClick={() => {
            setError(false)
            setAttempt(value => value + 1)
          }}
          >
            Retry verification
          </Button>
        </div>
      )}
    </div>
  )
}

function AboutDialog({ onClose }: { onClose: () => void }): ReactElement {
  return (
    <DialogWindow title="About Outlook Express" onClose={onClose}>
      <div className="flex flex-col items-center gap-3 p-4 w-64">
        <img
          src={assetPath(ICON.outlookExpress.lg)}
          alt=""
          className="size-8 pixelated"
          draggable={false}
        />
        <div className="text-center">
          <p className="font-bold">Outlook Express</p>
          <p className="mt-1">Version 1.0</p>
          <p className="mt-0.5 text-(--gray-text)">murasaki edition</p>
        </div>
        <Divider className="w-full" />
        <Button className="px-6" onClick={onClose}>Close</Button>
      </div>
    </DialogWindow>
  )
}

function MenuLabel({ menu }: { menu: string }): ReactElement {
  const [accelerator = '', ...rest] = menu

  return (
    <>
      <span className="underline">{accelerator}</span>
      {rest.join('')}
    </>
  )
}

function SendResultDialog({ result, onClose }: {
  result: { kind: 'success' | 'error', message: string }
  onClose: () => void
}): ReactElement {
  const okRef = useRef<HTMLButtonElement>(null)

  useMountEffect(() => okRef.current?.focus())

  return (
    <ModalWindow
      title="Outlook Express"
      width={340}
      height={150}
      contentClassName="flex flex-col"
      onClose={onClose}
    >
      <div className="flex min-h-0 flex-1 items-start gap-4 overflow-auto p-4">
        <img
          src={assetPath(`/icons/msg-${result.kind === 'success'
            ? 'checked'
            : 'error'}-32.png`)}
          alt=""
          className="size-8 shrink-0 pixelated"
          draggable={false}
        />
        <p>{result.message}</p>
      </div>
      <div className="flex shrink-0 justify-center px-3 pb-3">
        <Button ref={okRef} primary onClick={onClose}>OK</Button>
      </div>
    </ModalWindow>
  )
}

export function OutlookExpress({ windowId }: ProcessComponentProps): ReactElement {
  const { close } = useProcessActions()
  const [replyTo, setReplyTo] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [showAbout, setShowAbout] = useState(false)
  const [pending, setPending] = useState(false)
  const [status, setStatus] = useState('')
  const [token, setToken] = useState('')
  const [result, setResult] = useState<{ kind: 'success' | 'error', message: string } | null>(null)
  const widgetIdRef = useRef<string | null>(null)
  const sendingRef = useRef(false)
  const sendButtonRef = useRef<HTMLButtonElement>(null)

  const showError = (message: string): void => {
    setStatus(message)
    setResult({ kind: 'error', message })
  }

  const closeResult = (): void => {
    setResult(null)
    scheduleFrame(() => sendButtonRef.current?.focus())
  }

  const handleSend = async (): Promise<void> => {
    if (sendingRef.current)
      return
    if (!replyTo.trim() || !body.trim()) {
      showError('Enter your email address and a message.')
      return
    }
    if (!token) {
      showError('Complete the verification before sending.')
      return
    }
    sendingRef.current = true
    setPending(true)
    setStatus('Sending...')
    const outcome = await sendMail({
      replyTo,
      subject,
      body,
      turnstileToken: token,
    })
    if (outcome.ok) {
      setStatus('Message submitted.')
      setResult({ kind: 'success', message: 'Your message was submitted. Delivery is not guaranteed.' })
    }
    else {
      showError(outcome.message)
    }
    setToken('')
    if (widgetIdRef.current)
      window.turnstile?.reset(widgetIdRef.current)
    sendingRef.current = false
    setPending(false)
  }

  const handleNew = (): void => {
    setReplyTo('')
    setSubject('')
    setBody('')
    setStatus('')
  }

  const handleWindowClose = (): void => {
    close(windowId)
  }

  return (
    <ModalWindowHost windowId={windowId}>
      <div className="relative flex h-full flex-col">
        <InactiveClickGuard windowId={windowId} className="shrink-0">
          <WindowMenuBar>
            <WindowMenuBarMenu value="file">
              <WindowMenuBarTrigger><MenuLabel menu="File" /></WindowMenuBarTrigger>
              <WindowMenuBarContent className="w-36">
                <MenuItem reserveIconSpace disabled={pending} onClick={handleNew}>New</MenuItem>
                <MenuItem reserveIconSpace onClick={handleWindowClose}>Close</MenuItem>
              </WindowMenuBarContent>
            </WindowMenuBarMenu>
            <WindowMenuBarMenu value="help">
              <WindowMenuBarTrigger><MenuLabel menu="Help" /></WindowMenuBarTrigger>
              <WindowMenuBarContent className="w-48">
                <MenuItem reserveIconSpace onClick={() => setShowAbout(true)}>About Outlook Express</MenuItem>
              </WindowMenuBarContent>
            </WindowMenuBarMenu>
          </WindowMenuBar>
        </InactiveClickGuard>

        <Divider />

        <div className="flex flex-col gap-1 bg-(--button-face) p-2 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-12 text-right text-(--window-text) shrink-0">To:</span>
            <TextBox
              type="email"
              value={DEFAULT_TO}
              readOnly
              aria-label="To"
              className="flex-1"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-12 text-right text-(--window-text) shrink-0">Reply To:</span>
            <TextBox
              type="email"
              value={replyTo}
              onValueChange={setReplyTo}
              readOnly={pending}
              maxLength={254}
              placeholder="Your email address"
              aria-label="Reply To"
              className="flex-1"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-12 text-right text-(--window-text) shrink-0">Subject:</span>
            <TextBox
              type="text"
              value={subject}
              onValueChange={setSubject}
              readOnly={pending}
              maxLength={160}
              placeholder="(no subject)"
              aria-label="Subject"
              className="flex-1"
            />
          </div>
        </div>

        <Divider />

        <div className="flex-1 min-h-0 bg-(--button-face) p-1">
          <TextBox
            multiline
            value={body}
            onValueChange={setBody}
            readOnly={pending}
            maxLength={4000}
            placeholder="Write your message here..."
            aria-label="Message body"
            className="size-full"
          />
        </div>

        <Divider />

        <TurnstileWidget onToken={setToken} widgetIdRef={widgetIdRef} />

        <div className="flex items-center justify-end gap-1 bg-(--button-face) px-2 py-1.5 shrink-0">
          <Button ref={sendButtonRef} className="px-4" disabled={pending} onClick={handleSend}>Send</Button>
        </div>

        <WindowStatusBar>
          <WindowStatusBarField className="truncate" role="status" aria-live="polite">
            {status || (subject
              ? `Subject: ${subject}`
              : 'Ready')}
          </WindowStatusBarField>
        </WindowStatusBar>

        {showAbout && <AboutDialog onClose={() => setShowAbout(false)} />}
        {result && <SendResultDialog result={result} onClose={closeResult} />}
      </div>
    </ModalWindowHost>
  )
}
