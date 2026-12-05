// @ts-check
/*
 * Vercel runs this file as a Node.js server function, not in the browser.
 * The Playground sends same-origin requests to /api/community/<path>;
 * vercel.json rewrites them to this handler with <path> in the query string.
 * The handler forwards allowed requests to COMMUNITY_SERVICE_ORIGIN and
 * streams the response back, without forwarding cookies in either direction.
 * GitHub Pages calls the Community service directly; local Vite uses its own proxy.
 */
import { request as httpRequest } from 'node:http'
import { request as httpsRequest } from 'node:https'
import process from 'node:process'

/**
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 * @returns {void}
 */
export default function handler(req, res) {
  const origin = process.env.COMMUNITY_SERVICE_ORIGIN
  if (!origin) {
    res.writeHead(503, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Community service is not configured' }))
    return
  }

  const incoming = new URL(req.url ?? '/', 'http://localhost')
  const path = incoming.searchParams.get('path') ?? ''
  incoming.searchParams.delete('path')
  if (!/^(?:guestbook|chatbot|mail)$/.test(path)) {
    res.writeHead(404)
    res.end()
    return
  }

  const headers = { ...req.headers }
  delete headers.cookie

  const target = new URL(`/api/community/${path}`, origin)
  target.search = incoming.searchParams.toString()
  const send = target.protocol === 'https:'
    ? httpsRequest
    : httpRequest
  const upstream = send(target, {
    method: req.method,
    headers: {
      ...headers,
      'host': target.host,
      'x-forwarded-host': req.headers.host,
      'x-forwarded-proto': 'https',
    },
  }, (response) => {
    const responseHeaders = { ...response.headers }
    delete responseHeaders['set-cookie']
    res.writeHead(response.statusCode ?? 502, responseHeaders)
    response.pipe(res)
  })
  upstream.on('error', (error) => {
    console.error('Community service proxy failed:', error)
    if (!res.headersSent)
      res.writeHead(502, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Community service unavailable' }))
  })
  req.pipe(upstream)
}
