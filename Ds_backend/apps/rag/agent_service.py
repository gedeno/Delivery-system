
from llama_index.core.agent.workflow import FunctionAgent
from llama_index.llms.ollama import Ollama

from apps.rag.tools import search_menu_tool


# Connect to the local Qwen model
llm = Ollama(
    model="qwen2.5:3b",
    request_timeout=120,
)


# Create the AI agent
agent = FunctionAgent(
    tools=[search_menu_tool],
    llm=llm,
    system_prompt="""
    You are a restaurant assistant.

    Help customers find restaurants, food, and prices.

    Use the available tools when necessary.

    Answer using information returned by the tools.
    Do not invent restaurant names or prices.
    """
)


# Function to ask the agent a question
async def ask_agent(question: str):
    response = await agent.run(question)

    return str(response)
