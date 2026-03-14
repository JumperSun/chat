---
name: ChatGPT 对话系统规划
overview: 基于 React 前端 + Python FastAPI 后端 + OpenAI API，实现类 ChatGPT 的流式对话问答系统，会话数据仅在浏览器 localStorage 中持久化，无需登录。
todos: []
isProject: false
---

# ChatGPT 类对话问答系统 - 实现规划

## 一、分阶段实现规划

### 阶段一：基础骨架

**目标**：搭建前后端项目结构，打通端到端调用，实现单次问答（非流式也可接受）。


| 任务  | deliverable                                              |
| --- | -------------------------------------------------------- |
| 后端  | FastAPI 项目、`/api/chat` 路由、调用 OpenAI Chat Completions API |
| 后端  | 环境配置（`.env`、`OPENAI_API_KEY`）、CORS                       |
| 前端  | Vite + React 项目、Tailwind CSS                             |
| 前端  | 基础布局：消息列表区域 + 输入框 + 发送按钮                                 |
| 联调  | 能完成一次完整的「输入 → 后端 → OpenAI → 返回 → 展示」                     |


---

### 阶段二：流式对话与富文本

**目标**：实现流式输出与 Markdown 渲染，提升对话体验。


| 任务  | deliverable                                    |
| --- | ---------------------------------------------- |
| 后端  | 将 OpenAI 响应改为 stream，使用 `StreamingResponse` 转发 |
| 前端  | 使用 `fetch` + `ReadableStream` 解析 SSE，边收边渲染     |
| 前端  | 集成 react-markdown + remark-gfm，支持标题、列表、链接等     |
| 前端  | 集成 react-syntax-highlighter，代码块语法高亮            |
| 输入  | 多行输入：Enter 换行、Shift+Enter 发送                   |
| 输入  | 生成中显示「停止」按钮，支持 AbortController 取消              |


---

### 阶段三：会话管理

**目标**：支持多会话与本地持久化。


| 任务  | deliverable                      |
| --- | -------------------------------- |
| 侧边栏 | 新建会话、切换会话、删除会话（含确认）              |
| 持久化 | 使用 localStorage 保存会话列表及每条会话的消息历史 |
| 持久化 | 页面刷新后恢复最近选中会话及消息                 |
| 状态  | 会话标题可自动取首条用户问题，或支持手动编辑（可选）       |


---

### 阶段四：体验与容错

**目标**：提升易用性与健壮性。


| 任务  | deliverable                      |
| --- | -------------------------------- |
| 模型  | UI 中支持切换模型（如 gpt-4o、gpt-4o-mini） |
| 操作  | 对 AI 回复支持「重新生成」                  |
| 操作  | 对 AI 回复支持「复制」                    |
| 主题  | 深色 / 浅色主题切换（可选）                  |
| 容错  | API 失败、超时时的友好错误提示与重试入口           |


---

## 二、技术架构

```mermaid
flowchart TB
    subgraph frontend [React 前端]
        UI[对话 UI]
        Store[localStorage 会话存储]
        SSE[SSE 流式解析]
        UI --> Store
        UI --> SSE
    end
    
    subgraph backend [FastAPI 后端]
        API[/chat 接口]
        Proxy[OpenAI 代理]
        API --> Proxy
    end
    
    subgraph external [外部]
        OpenAI[OpenAI API]
    end
    
    frontend -->|HTTP POST + Stream| backend
    backend -->|Stream| OpenAI
    backend -->|Stream| frontend
```



### 2.1 前端技术选型


| 类别       | 选型                                  | 用途                 |
| -------- | ----------------------------------- | ------------------ |
| 框架       | React 18                            | 主框架，可选 Vite 作为构建工具 |
| 样式       | Tailwind CSS                        | 快速搭建 UI            |
| Markdown | react-markdown + remark-gfm         | 渲染 Markdown        |
| 代码高亮     | react-syntax-highlighter            | 代码块高亮              |
| 流式请求     | fetch + ReadableStream              | 解析 SSE 流式响应        |
| 状态       | React useState/useReducer 或 Zustand | 会话与消息状态            |
| 持久化      | localStorage                        | 会话列表与消息历史          |


### 2.2 后端技术选型


| 类别       | 选型                | 用途                 |
| -------- | ----------------- | ------------------ |
| 框架       | FastAPI           | 异步 API 服务          |
| HTTP 客户端 | httpx             | 异步请求 OpenAI API    |
| 流式       | StreamingResponse | 将 OpenAI 流式响应转发给前端 |
| 环境变量     | python-dotenv     | 管理 OPENAI_API_KEY  |


### 2.3 数据流

1. 用户输入问题 → 前端发送 POST `/api/chat`，body 包含 `messages` 数组
2. 后端将 `messages` 转发给 OpenAI Chat Completions API（stream=True）
3. 后端以 SSE 形式流式返回，前端用 `ReadableStream` 解析
4. 前端边收边渲染，消息写完后写入 localStorage

---

## 三、项目结构建议

```
chat/
├── frontend/                 # React 前端
│   ├── src/
│   │   ├── components/       # 消息气泡、输入框、侧边栏等
│   │   ├── hooks/            # useChat、useLocalStorage
│   │   ├── lib/              # API 调用、流式解析
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                  # FastAPI 后端
│   ├── main.py               # 入口、/api/chat 路由
│   ├── services/
│   │   └── openai_client.py  # OpenAI 流式调用封装
│   ├── requirements.txt
│   └── .env                  # OPENAI_API_KEY
│
└── README.md
```

---

## 四、核心接口设计

### 4.1 POST /api/chat（流式）

**请求体：**

```json
{
  "messages": [
    { "role": "user", "content": "你好" },
    { "role": "assistant", "content": "你好！" },
    { "role": "user", "content": "1+1 等于几？" }
  ],
  "model": "gpt-4o-mini"
}
```

**响应：** `Content-Type: text/event-stream`，SSE 格式，每行 `data: {"content": "..."}` 或 `data: [DONE]`

---

## 五、实现顺序总结

按上述四个阶段依次推进：阶段一打基础，阶段二完成核心对话体验，阶段三加入会话管理与持久化，阶段四做体验与容错增强。每个阶段完成后可独立 demo 验证。

---

## 六、注意事项

- **API Key 安全**：OpenAI API Key 仅保存在后端 `.env`，前端不暴露；生产环境需配置 CORS
- **流式解析**：建议使用 `ReadableStream` + `TextDecoder` 逐块解析，避免 SSE 行截断问题
- **localStorage 容量**：约 5MB，会话多时可考虑只保留最近 N 条消息或启用 IndexedDB

