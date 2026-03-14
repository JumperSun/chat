import { useState, useCallback, useEffect, useRef } from 'react'
import { ChatInput } from './components/ChatInput'
import { MessageBubble } from './components/MessageBubble'
import { Sidebar } from './components/Sidebar'
import { useChat } from './hooks/useChat'
import { useSessions } from './hooks/useSessions'
import type { ChatMessage } from './lib/api'

const MODELS = [
  { id: 'gpt-4o-mini', label: 'GPT-4o Mini' },
  { id: 'gpt-4o', label: 'GPT-4o' },
]

function App() {
  const [input, setInput] = useState('')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [model, setModel] = useState('gpt-4o-mini')
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return true
    }
    return false
  })

  const {
    sessions,
    currentId,
    createSession,
    selectSession,
    deleteSession,
    updateSession,
    ensureCurrent,
  } = useSessions()

  const {
    messages,
    setMessages,
    loading,
    error,
    send,
    stop,
    regenerate,
  } = useChat(model)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  useEffect(() => {
    ensureCurrent()
  }, [ensureCurrent])

  const lastLoadedIdRef = useRef<string | null>(null)
  useEffect(() => {
    if (currentId !== lastLoadedIdRef.current) {
      lastLoadedIdRef.current = currentId
      const session = sessions.find((s) => s.id === currentId)
      setMessages(session ? (session.messages as ChatMessage[]) : [])
    }
  }, [currentId, sessions, setMessages])

  const handleSend = useCallback(() => {
    const text = input.trim()
    if (!text) return
    if (!currentId) {
      createSession()
    }
    setInput('')
    send(text)
  }, [input, currentId, createSession, send])

  const handleRegenerate = useCallback(() => {
    regenerate()
  }, [regenerate])

  const handleCopy = useCallback(async (content: string) => {
    try {
      await navigator.clipboard.writeText(content)
    } catch {
      // 降级
      const ta = document.createElement('textarea')
      ta.value = content
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
  }, [])

  useEffect(() => {
    if (currentId && messages.length > 0) {
      const firstUser = messages.find((m) => m.role === 'user')?.content
      const title = (firstUser?.slice(0, 30) || '新对话') + (firstUser && firstUser.length >= 30 ? '...' : '')
      updateSession(currentId, { title, messages })
    }
  }, [currentId, messages, updateSession])

  return (
    <div className="h-screen flex bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">
      <Sidebar
        sessions={sessions}
        currentId={currentId}
        onSelect={selectSession}
        onNew={createSession}
        onDelete={deleteSession}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />
      <main className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-lg font-semibold">Chat</h1>
          <div className="flex items-center gap-2">
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="px-3 py-1.5 rounded-lg bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-sm"
            >
              {dark ? '浅色' : '深色'}
            </button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
              <p className="text-lg mb-2">开始新对话</p>
              <p className="text-sm">输入问题，Enter 发送，Shift+Enter 换行</p>
            </div>
          )}
          {messages.map((msg, i) => (
            <MessageBubble
              key={i}
              message={msg}
              onCopy={msg.role === 'assistant' ? handleCopy : undefined}
              onRegenerate={
                msg.role === 'assistant' && i === messages.length - 1
                  ? handleRegenerate
                  : undefined
              }
              isStreaming={
                loading && msg.role === 'assistant' && i === messages.length - 1
              }
            />
          ))}
        </div>
        {error && (
          <div className="flex items-center justify-between px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                const lastUser = [...messages].reverse().find((m) => m.role === 'user')
                if (lastUser) {
                  const idx = messages.findIndex((m) => m === lastUser)
                  const history = messages.slice(0, idx)
                  send(lastUser.content, history)
                }
              }}
              className="ml-2 px-3 py-1 rounded bg-red-100 dark:bg-red-900/50 hover:bg-red-200 dark:hover:bg-red-900/70"
            >
              重试
            </button>
          </div>
        )}
        <ChatInput
          value={input}
          onChange={setInput}
          onSend={handleSend}
          loading={loading}
          onStop={stop}
          disabled={false}
        />
      </main>
    </div>
  )
}

export default App
