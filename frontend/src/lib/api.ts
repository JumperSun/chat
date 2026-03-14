/**
 * Chat API 调用与流式解析
 */

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface ChatRequest {
  messages: ChatMessage[]
  model?: string
}

export async function* streamChat(
  messages: ChatMessage[],
  model: string,
  signal?: AbortSignal
): AsyncGenerator<{ content?: string; error?: string }> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, model }),
    signal,
  })
  if (!res.ok) {
    const text = await res.text()
    yield { error: text || `HTTP ${res.status}` }
    return
  }
  const reader = res.body?.getReader()
  if (!reader) {
    yield { error: '无响应体' }
    return
  }
  const decoder = new TextDecoder()
  let buf = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })
      const lines = buf.split('\n')
      buf = lines.pop() ?? ''
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          if (data === '[DONE]') return
          try {
            const parsed = JSON.parse(data) as { content?: string; error?: string }
            if (parsed.error) yield { error: parsed.error }
            else if (parsed.content) yield { content: parsed.content }
          } catch {
            // 忽略解析失败
          }
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}
