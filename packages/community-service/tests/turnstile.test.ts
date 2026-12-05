import assert from 'node:assert/strict'
import process from 'node:process'
// eslint-disable-next-line test/no-import-node-test
import { after, test } from 'node:test'
import { verifyTurnstile } from '../turnstile.ts'

const originalFetch = globalThis.fetch
const originalSecret = process.env.TURNSTILE_SECRET_KEY
const originalNodeEnv = process.env.NODE_ENV
after(() => {
  globalThis.fetch = originalFetch
  if (originalSecret === undefined)
    delete process.env.TURNSTILE_SECRET_KEY
  else
    process.env.TURNSTILE_SECRET_KEY = originalSecret
  if (originalNodeEnv === undefined)
    Reflect.deleteProperty(process.env, 'NODE_ENV')
  else
    Reflect.set(process.env, 'NODE_ENV', originalNodeEnv)
})

test('validates success, action and an approved frontend hostname', async () => {
  process.env.TURNSTILE_SECRET_KEY = 'test-secret'
  Reflect.set(process.env, 'NODE_ENV', 'production')
  let result: unknown = { success: true, action: 'outlook_mail', hostname: 'zixing8284.github.io' }
  globalThis.fetch = async (input, init) => {
    assert.equal(input, 'https://challenges.cloudflare.com/turnstile/v0/siteverify')
    assert.equal(init?.method, 'POST')
    assert.equal(new URLSearchParams(String(init?.body)).get('response'), 'token')
    return Response.json(result)
  }
  assert.equal(await verifyTurnstile('token'), true)
  for (result of [
    { success: false, action: 'outlook_mail', hostname: 'zixing8284.github.io' },
    { success: true, action: 'other', hostname: 'zixing8284.github.io' },
    { success: true, action: 'outlook_mail', hostname: 'localhost' },
    { success: true, action: 'outlook_mail', hostname: 'evil.example' },
  ]) {
    assert.equal(await verifyTurnstile('token'), false)
  }
  globalThis.fetch = async () => new Response(null, { status: 500 })
  await assert.rejects(verifyTurnstile('token'))
})

test('rejects localhost even in local development', async () => {
  process.env.TURNSTILE_SECRET_KEY = 'test-secret'
  globalThis.fetch = async () => Response.json({
    success: true,
    action: 'outlook_mail',
    hostname: 'localhost',
  })
  Reflect.set(process.env, 'NODE_ENV', 'development')
  assert.equal(await verifyTurnstile('token'), false)
})
