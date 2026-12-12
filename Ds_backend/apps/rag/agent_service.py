
import asyncio
import threading

from llama_index.core.agent.workflow import FunctionAgent
from llama_index.core.memory import Memory
from llama_index.llms.ollama import Ollama

from apps.rag.tools import (
    search_menu_tool,
    search_knowledge_base_tool,
)


# 1. Create the local LLM
llm = Ollama(
    model="qwen2.5:3b",
    request_timeout=120,
)


# 2. Create the AI Agent
agent = FunctionAgent(
    tools=[
        search_menu_tool,
        search_knowledge_base_tool,
    ],
    llm=llm,
    system_prompt="""
    You are a restaurant assistant.

    Help customers find restaurants, food, and prices.

    Use the available tools when necessary.

    Answer using information returned by the tools.
    Do not invent restaurant names or prices.

    Remember previous messages in the conversation.
    Use previous messages to understand follow-up questions.
    """,
)


# 3. Store conversation memories
conversation_memories = {}


# 4. Create one persistent event loop
event_loop = asyncio.new_event_loop()

loop_ready = threading.Event()


def start_event_loop():
    asyncio.set_event_loop(event_loop)

    loop_ready.set()

    event_loop.run_forever()


loop_thread = threading.Thread(
    target=start_event_loop,
    daemon=True,
)

loop_thread.start()

loop_ready.wait()


# 5. Run the AI Agent with conversation memory
async def run_agent(question: str, conversation_id: str):

    print("Conversation ID:", conversation_id)

    if conversation_id not in conversation_memories:

        print("Creating NEW conversation memory")

        conversation_memories[conversation_id] = (
            Memory.from_defaults(
                session_id=conversation_id,
                token_limit=4000,
            )
        )

    else:

        print("Reusing EXISTING conversation memory")

    memory = conversation_memories[conversation_id]

    response = await agent.run(
        user_msg=question,
        memory=memory,
    )

    return str(response)


# 6. Synchronous function called by Django
def ask_agent(question: str, conversation_id: str):

    future = asyncio.run_coroutine_threadsafe(
        run_agent(question, conversation_id),
        event_loop,
    )

    return future.result()
