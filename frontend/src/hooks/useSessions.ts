import { useState, useCallback, useEffect } from 'react'
import type { Session } from '../components/Sidebar'

const STORAGE_KEY = 'chat-sessions'
const CURRENT_KEY = 'chat-current-id'

function loadSessions(): Session[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveSessions(sessions: Session[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions))
}

function loadCurrentId(): string | null {
  return localStorage.getItem(CURRENT_KEY)
}

function saveCurrentId(id: string | null) {
  if (id) localStorage.setItem(CURRENT_KEY, id)
  else localStorage.removeItem(CURRENT_KEY)
}

function generateId() {
  return `s_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export function useSessions() {
  const [sessions, setSessions] = useState<Session[]>(() => loadSessions())
  const [currentId, setCurrentId] = useState<string | null>(() => loadCurrentId())

  useEffect(() => {
    saveSessions(sessions)
  }, [sessions])

  useEffect(() => {
    saveCurrentId(currentId)
  }, [currentId])

  const current = sessions.find((s) => s.id === currentId) ?? null

  const createSession = useCallback(() => {
    const id = generateId()
    const session: Session = {
      id,
      title: '新对话',
      messages: [],
    }
    setSessions((prev) => [session, ...prev])
    setCurrentId(id)
    return id
  }, [])

  const selectSession = useCallback((id: string) => {
    setCurrentId(id)
  }, [])

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id))
    if (currentId === id) {
      const rest = sessions.filter((s) => s.id !== id)
      setCurrentId(rest[0]?.id ?? null)
    }
  }, [currentId, sessions])

  const updateSession = useCallback((id: string, updates: Partial<Session>) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    )
  }, [])

  const ensureCurrent = useCallback(() => {
    if (sessions.length === 0) {
      return createSession()
    }
    if (!currentId || !sessions.some((s) => s.id === currentId)) {
      setCurrentId(sessions[0].id)
      return sessions[0].id
    }
    return currentId
  }, [sessions, currentId, createSession])

  return {
    sessions,
    currentId,
    current,
    createSession,
    selectSession,
    deleteSession,
    updateSession,
    ensureCurrent,
  }
}
