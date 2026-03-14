import { useState, useCallback, useRef } from 'react'
import { streamChat, type ChatMessage } from '../lib/api'

export function useChat(model: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const send = useCallback(
    async (content: string, historyOverride?: ChatMessage[]) => {
      if (!content.trim() || loading) return
      setError(null)
      const userMsg: ChatMessage = { role: 'user', content: content.trim() }
      const assistantMsg: ChatMessage = { role: 'assistant', content: '' }
      const baseHistory = historyOverride ?? messages
      if (historyOverride) {
        setMessages([...historyOverride, userMsg, assistantMsg])
      } else {
        setMessages((prev) => [...prev, userMsg, assistantMsg])
      }
      setLoading(true)
      abortRef.current = new AbortController()
      const apiMessages: ChatMessage[] = [...baseHistory, userMsg]
      try {
        for await (const chunk of streamChat(
          apiMessages,
          model,
          abortRef.current.signal
        )) {
          if (chunk.error) {
            setError(chunk.error)
            setMessages((prev) => {
              const next = [...prev]
              next[next.length - 1] = {
                role: 'assistant',
                content: `[错误] ${chunk.error}`,
              }
              return next
            })
            break
          }
          if (chunk.content) {
            setMessages((prev) => {
              const next = [...prev]
              next[next.length - 1] = {
                role: 'assistant',
                content: (next[next.length - 1]?.content ?? '') + chunk.content,
              }
              return next
            })
          }
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          // 用户取消，保留已生成内容
        } else {
          setError(String(err))
          setMessages((prev) => {
            const next = [...prev]
            const last = next[next.length - 1]
            if (last?.role === 'assistant') {
              next[next.length - 1] = {
                role: 'assistant',
                content: (last.content || '') + `\n[错误] ${err}`,
              }
            }
            return next
          })
        }
      } finally {
        setLoading(false)
        abortRef.current = null
      }
    },
    [messages, model, loading]
  )

  const regenerateLastReply = useCallback(() => {
    const lastUserIdx = [...messages].reverse().findIndex((m) => m.role === 'user')
    if (lastUserIdx < 0) return
    const idx = messages.length - 1 - lastUserIdx
    const lastUser = messages[idx]
    const history = messages.slice(0, idx)
    setMessages(history)
    send(lastUser.content, history)
  }, [messages, send])

  const stop = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort()
    }
  }, [])


  const setMessagesFromOutside = useCallback((msgs: ChatMessage[]) => {
    setMessages(msgs)
  }, [])

  return {
    messages,
    setMessages: setMessagesFromOutside,
    loading,
    error,
    send,
    stop,
    regenerate: regenerateLastReply,
  }
}
