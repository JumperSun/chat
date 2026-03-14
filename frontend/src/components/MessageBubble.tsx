import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { ChatMessage } from '../lib/api'

interface MessageBubbleProps {
  message: ChatMessage
  onCopy?: (content: string) => void
  onRegenerate?: () => void
  isStreaming?: boolean
}

export function MessageBubble({
  message,
  onCopy,
  onRegenerate,
  isStreaming,
}: MessageBubbleProps) {
  const isUser = message.role === 'user'

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-blue-500 text-white'
            : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ node, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '')
                  return match ? (
                    <SyntaxHighlighter
                      style={oneDark as any}
                      language={match[1]}
                      PreTag="div"
                      customStyle={{ margin: '0.5em 0', borderRadius: '8px' }}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code
                      className="bg-gray-200 dark:bg-gray-600 px-1 rounded"
                      {...props}
                    >
                      {children}
                    </code>
                  )
                },
              }}
            >
              {message.content + (isStreaming ? '▌' : '')}
            </ReactMarkdown>
          </div>
        )}
        {!isUser && message.content && (
          <div className="flex gap-2 mt-2">
            {onCopy && (
              <button
                type="button"
                onClick={() => onCopy(message.content)}
                className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                复制
              </button>
            )}
            {onRegenerate && !isStreaming && (
              <button
                type="button"
                onClick={onRegenerate}
                className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                重新生成
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
