"""OpenAI Chat Completions 流式调用封装"""

import json
from typing import AsyncGenerator

from openai import AsyncOpenAI


async def chat_stream(
    messages: list[dict[str, str]],
    model: str = "gpt-4o-mini",
) -> AsyncGenerator[str, None]:
    """流式调用 OpenAI Chat Completions API，yield SSE 格式的 data 行"""
    client = AsyncOpenAI()
    stream = await client.chat.completions.create(
        model=model,
        messages=messages,
        stream=True,
    )
    async for chunk in stream:
        if chunk.choices and len(chunk.choices) > 0:
            delta = chunk.choices[0].delta
            if delta and delta.content:
                data = json.dumps({"content": delta.content})
                yield f"data: {data}\n\n"
    yield "data: [DONE]\n\n"
