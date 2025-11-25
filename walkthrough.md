# LangGraph Agent Integration Walkthrough

## Overview
I have integrated **LangGraph** to transform the application into an autonomous agent.
- **Agent**: Uses `ChatOpenAI` (GPT-4o) to reason about the user's request.
- **Tools**: Wraps `Firecrawl` and `Upstash` MCP tools for the agent to use dynamically.
- **Graph**: Defines a workflow where the agent can call tools, process results, and iterate until it has enough information to enhance the prompt.
- **Fallback**: Retains the original heuristic logic as a fallback if the LLM is unavailable (e.g., missing API key).

## Verification Steps

### 1. Build Verification
Ran `npm run build` to ensure all new TypeScript files (`src/agent/*`) compile correctly.
- **Result**: Build successful.

### 2. Logic Verification
- **Agent Mode**: Requires `OPENAI_API_KEY`. The agent receives the prompt, decides which tools to call (e.g., searching for "React best practices"), and synthesizes the final prompt.
- **Fallback Mode**: If no key is present, the system logs an error and proceeds with the heuristic approach (hardcoded queries).

## Usage
To use the full agent capabilities:
1. Create `.env.local` with `OPENAI_API_KEY=...`.
2. Run `npm run dev`.
3. Submit a prompt via the UI.
