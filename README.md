# Chat - 类 ChatGPT 对话问答系统

基于 React + FastAPI + OpenAI API 的流式对话系统，支持多会话与 localStorage 持久化。

## 技术栈

- 前端：React 18 + Vite + Tailwind CSS + react-markdown + react-syntax-highlighter
- 后端：FastAPI + OpenAI Python SDK
- 持久化：localStorage（无登录）

## 快速开始

### 1. 后端

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
python3 -m pip install -r requirements.txt
cp .env.example .env
# 编辑 .env，填入 OPENAI_API_KEY
uvicorn main:app --reload --port 8000
```

### 2. 前端

```bash
cd frontend
npm install
npm run dev
```

访问 http://localhost:5173

### 3. API Key

在 `backend/.env` 中配置：

```
OPENAI_API_KEY=sk-your-key-here
```

## 功能

- 流式对话
- Markdown 与代码高亮
- 多会话、新建/切换/删除
- 模型切换（gpt-4o-mini、gpt-4o）
- 重新生成、复制回复
- 深色/浅色主题
- Enter 发送，Shift+Enter 换行
- 停止生成
