import process from 'node:process'

export async function verifyTurnstile(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret)
    throw new Error('Turnstile secret is not configured')

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: token }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok)
    throw new Error(`Turnstile siteverify returned ${response.status}`)

  const result: unknown = await response.json()
  const allowedHostnames = ['murasaki-playground.vercel.app', 'zixing8284.github.io']

  return typeof result === 'object' && result !== null
    && 'success' in result && result.success === true
    && 'action' in result && result.action === 'outlook_mail'
    && 'hostname' in result && typeof result.hostname === 'string'
    && allowedHostnames.includes(result.hostname)
}
