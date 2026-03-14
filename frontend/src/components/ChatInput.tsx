import React, { useRef, useCallback } from 'react'

interface ChatInputProps {
  value: string
  onChange: (v: string) => void
  onSend: () => void
  loading?: boolean
  onStop?: () => void
  disabled?: boolean
}

export function ChatInput({
  value,
  onChange,
  onSend,
  loading,
  onStop,
  disabled,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        onSend()
      }
    },
    [onSend]
  )

  return (
    <div className="flex gap-2 items-end p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="输入消息，Enter 发送，Shift+Enter 换行"
        rows={1}
        className="flex-1 resize-none rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] max-h-32"
        disabled={disabled}
      />
      {loading && onStop ? (
        <button
          type="button"
          onClick={onStop}
          className="px-4 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium"
        >
          停止
        </button>
      ) : (
        <button
          type="button"
          onClick={onSend}
          disabled={disabled || !value.trim()}
          className="px-4 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium"
        >
          发送
        </button>
      )}
    </div>
  )
}
