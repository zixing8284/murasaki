import assert from 'node:assert/strict'
// eslint-disable-next-line test/no-import-node-test
import { test } from 'node:test'
import { createOutlookMailHandler } from '../outlook-mail.ts'

function request(data: unknown): Request {
  return new Request('https://service.example/api/community/mail', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

const valid = {
  replyTo: ' visitor@example.com ',
  subject: ' Hello ',
  body: ' Message ',
  turnstileToken: 'token',
}

test('validates input and sends only the normalized reply address, subject and message', async () => {
  const sent: unknown[] = []
  const handler = createOutlookMailHandler({
    isConfigured: () => true,
    verify: async token => token === 'token',
    reserveSend: async () => true,
    send: async (submission) => {
      sent.push(submission)
      return true
    },
  })
  const response = await handler(request({ ...valid, to: 'someone@example.com' }))
  assert.equal(response.status, 202)
  assert.deepEqual(sent, [
    { replyTo: 'visitor@example.com', subject: 'Hello', body: 'Message' },
  ])

  for (const data of [
    { ...valid, replyTo: 'visitor@example.com\nBcc: other@example.com' },
    { ...valid, replyTo: 'visitor@@example.com' },
    { ...valid, subject: 'hello\r\nBcc: someone@example.com' },
    {
      ...valid,
      body: ' '.repeat(5),
    },
    {
      ...valid,
      body: 'x'.repeat(4001),
    },
    {
      ...valid,
      subject: 'x'.repeat(161),
    },
    {
      ...valid,
      body: 'x'.repeat(25 * 1024),
    },
  ]) {
    assert.equal((await handler(request(data))).status, 400)
  }
  assert.equal(sent.length, 1)
  assert.equal((await handler(new Request('https://service.example', { method: 'POST', body: '{' }))).status, 400)
})

test('reports configuration, rate limit and provider errors without sending again', async () => {
  let sent = 0
  let configured = false
  let permitted = true
  let succeeds = true
  const handler = createOutlookMailHandler({
    isConfigured: () => configured,
    verify: async () => true,
    reserveSend: async () => permitted,
    send: async () => {
      sent++
      return succeeds
    },
  })
  assert.equal((await handler(request(valid))).status, 503)
  configured = true
  permitted = false
  assert.equal((await handler(request(valid))).status, 429)
  assert.equal(sent, 0)
  permitted = true
  succeeds = false
  assert.equal((await handler(request(valid))).status, 502)
  assert.equal(sent, 1)
})

test('rejects invalid verification before consuming mail quota or sending', async () => {
  let reserved = 0
  const handler = createOutlookMailHandler({
    isConfigured: () => true,
    verify: async () => false,
    reserveSend: async () => {
      reserved++
      return true
    },
    send: async () => true,
  })
  for (const token of [
    '',
    'x'.repeat(2049),
    'invalid',
  ]) {
    assert.equal((await handler(request({ ...valid, turnstileToken: token }))).status, 403)
  }
  assert.equal(reserved, 0)
})
