interface MailSubmission {
  replyTo: string
  subject: string
  body: string
}

interface MailDependencies {
  isConfigured: () => boolean
  verify: (token: string) => Promise<boolean>
  reserveSend: () => Promise<boolean>
  send: (submission: MailSubmission) => Promise<boolean>
}

const MAX_REQUEST_BYTES = 24 * 1024
const EMAIL_PATTERN = /^[\w.!#$%&'*+/=?^`{|}~-]+@[A-Z0-9](?:[A-Z0-9.-]*[A-Z0-9])?\.[A-Z]{2,63}$/i

function parseSubmission(data: unknown): MailSubmission | null {
  if (typeof data !== 'object' || data === null || !('replyTo' in data) || !('subject' in data) || !('body' in data))
    return null
  if (typeof data.replyTo !== 'string' || typeof data.subject !== 'string' || typeof data.body !== 'string')
    return null

  const replyTo = data.replyTo.trim()
  const subject = data.subject.trim()
  const body = data.body.trim()
  if (
    replyTo.length > 254 || !EMAIL_PATTERN.test(replyTo)
    || replyTo.includes('..') || replyTo.startsWith('.') || replyTo.split('@')[0]?.endsWith('.')
    || subject.length > 160 || Array.from(subject).some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)
    || !body || body.length > 4000
  ) {
    return null
  }
  return { replyTo, subject: subject || '(no subject)', body }
}

async function readSubmission(request: Request): Promise<unknown> {
  const reader = request.body?.getReader()
  if (!reader)
    return null

  const chunks: Uint8Array[] = []
  let length = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done)
      break
    length += value.length
    if (length > MAX_REQUEST_BYTES) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  const bytes = new Uint8Array(length)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.length
  }
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) as unknown
  }
  catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError)
      return null
    throw error
  }
}

export function createOutlookMailHandler({ isConfigured, verify, reserveSend, send }: MailDependencies): (request: Request) => Promise<Response> {
  return async (request) => {
    const data = await readSubmission(request)
    const submission = parseSubmission(data)
    if (!submission)
      return Response.json({ error: 'Enter a valid reply email and a message of up to 4000 characters' }, { status: 400 })
    if (!isConfigured())
      return Response.json({ error: 'Mail service is not configured' }, { status: 503 })

    if (typeof data !== 'object' || data === null || !('turnstileToken' in data)
      || typeof data.turnstileToken !== 'string' || !data.turnstileToken || data.turnstileToken.length > 2048) {
      return Response.json({ error: 'Verification required' }, { status: 403 })
    }
    try {
      if (!await verify(data.turnstileToken))
        return Response.json({ error: 'Verification failed' }, { status: 403 })
    }
    catch (error) {
      console.error('Turnstile verification failed:', error)
      return Response.json({ error: 'Verification unavailable' }, { status: 503 })
    }

    try {
      if (!await reserveSend())
        return Response.json({ error: 'Mail limit reached. Please try again later.' }, { status: 429 })
    }
    catch (error) {
      console.error('Outlook mail rate limit failed:', error)
      return Response.json({ error: 'Mail service unavailable' }, { status: 503 })
    }
    try {
      if (!await send(submission))
        return Response.json({ error: 'Mail service unavailable' }, { status: 502 })
    }
    catch (error) {
      console.error('Outlook mail request failed:', error)
      return Response.json({ error: 'Mail service unavailable' }, { status: 502 })
    }
    return Response.json({ ok: true }, { status: 202 })
  }
}
