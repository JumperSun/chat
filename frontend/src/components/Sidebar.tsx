
export interface Session {
  id: string
  title: string
  messages: { role: 'user' | 'assistant'; content: string }[]
}

interface SidebarProps {
  sessions: Session[]
  currentId: string | null
  onSelect: (id: string) => void
  onNew: () => void
  onDelete: (id: string) => void
  collapsed?: boolean
  onToggleCollapse?: () => void
}

export function Sidebar({
  sessions,
  currentId,
  onSelect,
  onNew,
  onDelete,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  return (
    <aside
      className={`flex flex-col bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transition-all ${
        collapsed ? 'w-14' : 'w-64'
      }`}
    >
      <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700">
        {!collapsed && (
          <button
            type="button"
            onClick={onNew}
            className="w-full py-2 px-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium"
          >
            新建会话
          </button>
        )}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
            aria-label={collapsed ? '展开' : '收起'}
          >
            {collapsed ? '→' : '←'}
          </button>
        )}
      </div>
      {!collapsed && (
        <div className="flex-1 overflow-y-auto p-2">
          {sessions.map((s) => (
            <div
              key={s.id}
              className={`group flex items-center gap-1 rounded-lg px-3 py-2 cursor-pointer mb-1 ${
                currentId === s.id
                  ? 'bg-blue-100 dark:bg-blue-900/50'
                  : 'hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
              onClick={() => onSelect(s.id)}
            >
              <span className="flex-1 truncate text-sm">{s.title || '新对话'}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  if (window.confirm('确定删除该会话？')) onDelete(s.id)
                }}
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 text-xs"
              >
                删除
              </button>
            </div>
          ))}
        </div>
      )}
    </aside>
  )
}
