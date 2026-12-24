import asyncio
import threading

from django.conf import settings

from llama_index.core.agent.workflow import FunctionAgent
from llama_index.core.memory import Memory
from llama_index.llms.google_genai import GoogleGenAI

from apps.rag.tools import (
    search_menu_tool,
    search_knowledge_base_tool,
)


def get_agent_llm():
    return GoogleGenAI(
        model="gemini-flash-latest",
        api_key=settings.GEMINI_API_KEY,
        temperature=0.2,
    )


agent = FunctionAgent(
    tools=[
        search_menu_tool,
        search_knowledge_base_tool,
    ],
    llm=get_agent_llm(),
    system_prompt="""
You are a helpful restaurant assistant.

Help customers find restaurants, food, and prices.

Use search_menu for food names, restaurant names,
prices, and available menu items.

Use search_knowledge_base for restaurant descriptions,
locations, cuisine types, and other stored knowledge.

Never invent restaurant names or prices.

If information is unavailable, say so clearly.

Remember previous messages in the conversation.
Use previous messages to understand follow-up questions.
""",
)


conversation_memories = {}
memory_lock = threading.Lock()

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


def get_conversation_memory(conversation_id):
    with memory_lock:
        if conversation_id not in conversation_memories:
            conversation_memories[conversation_id] = (
                Memory.from_defaults(
                    session_id=conversation_id,
                    token_limit=4000,
                )
            )

        return conversation_memories[conversation_id]


async def run_agent(question, conversation_id):
    memory = get_conversation_memory(conversation_id)

    response = await agent.run(
        user_msg=question,
        memory=memory,
    )

    return str(response)


def ask_agent(question, conversation_id):
    future = asyncio.run_coroutine_threadsafe(
        run_agent(question, conversation_id),
        event_loop,
    )

    return future.result()
