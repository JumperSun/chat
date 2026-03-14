"""FastAPI 入口，/api/chat 流式接口"""

from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from services.openai_client import chat_stream


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]
    model: str = "gpt-4o-mini"


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动时加载 .env
    from dotenv import load_dotenv
    load_dotenv()
    yield


app = FastAPI(title="Chat API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/api/chat")
async def chat(request: ChatRequest):
    """流式对话接口，返回 SSE"""
    if not request.messages:
        raise HTTPException(status_code=400, detail="messages 不能为空")
    msgs = [{"role": m.role, "content": m.content} for m in request.messages]
    return StreamingResponse(
        _stream_response(msgs, request.model),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


async def _stream_response(messages: list[dict], model: str):
    """将 OpenAI 流式响应转发给客户端"""
    try:
        async for chunk in chat_stream(messages, model):
            yield chunk
    except Exception as e:
        # 出错时发送错误事件，便于前端展示
        import json
        yield f'data: {json.dumps({"error": str(e)})}\n\n'
