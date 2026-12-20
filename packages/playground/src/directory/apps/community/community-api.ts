import { request } from '../../../lib/http'

const API_ORIGIN = import.meta.env.VITE_COMMUNITY_API_ORIGIN?.replace(/\/+$/, '') ?? ''
const API = `${API_ORIGIN}/api/community`

export interface GuestbookEntry {
  id: number
  name: string | null
  comment: string
  create_at: string
}

export interface GuestbookPage {
  entries: GuestbookEntry[]
  totalPages: number
}

export interface GuestbookDraft {
  name: string
  email: string
  comment: string
}

export interface ChatTurn {
  role: 'user' | 'assistant'
  content: string
}

interface ChatStreamEvent {
  choices?: { delta?: { content?: string } }[]
  error?: { message?: string }
}

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`)
  }
  return response.json() as Promise<T>
}

export async function fetchGuestbook(page: number, signal: AbortSignal): Promise<GuestbookPage> {
  return readJson<GuestbookPage>(await request(`${API}/guestbook?page=${page}`, { signal }))
}

export async function postGuestbook(draft: GuestbookDraft): Promise<void> {
  await readJson(await request(`${API}/guestbook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(draft),
  }))
}

export async function streamChat(history: ChatTurn[], signal: AbortSignal, onContent: (content: string) => void): Promise<void> {
  const response = await request(`${API}/chatbot`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: history.map(({ role, content }) => ({ role, content })),
    }),
    signal,
  })
  if (!response.ok || !response.body)
    throw new Error(`Request failed (${response.status})`)

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ''
  let content = ''
  let done = false
  while (!done) {
    const chunk = await reader.read()
    if (chunk.done)
      break
    buffer += chunk.value
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const rawLine of lines) {
      const line = rawLine.trim()
      if (!line.startsWith('data:'))
        continue
      const data = line.slice(5).trim()
      if (data === '[DONE]') {
        done = true
        break
      }
      const event: ChatStreamEvent = JSON.parse(data)
      if (event.error)
        throw new Error(event.error.message ?? 'Chat service failed')
      const delta = event.choices?.[0]?.delta?.content
      if (delta) {
        content += delta
        onContent(content)
      }
    }
  }
  if (!done)
    throw new Error('Chat response ended unexpectedly')
}
