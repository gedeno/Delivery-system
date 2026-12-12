
from llama_index.core.agent.workflow import FunctionAgent
from llama_index.core.workflow import Context
from llama_index.llms.ollama import Ollama

from apps.rag.tools import (
    search_menu_tool,
    search_knowledge_base_tool,
)


llm = Ollama(
    model="qwen2.5:3b",
    request_timeout=120,
)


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
    """
)


# Store separate memory for each conversation
conversation_contexts = {}


async def ask_agent(question: str, conversation_id: str):

    if conversation_id not in conversation_contexts:
        conversation_contexts[conversation_id] = Context(agent)

    context = conversation_contexts[conversation_id]

    response = await agent.run(
        user_msg=question,
        ctx=context,
    )

    return str(response)
