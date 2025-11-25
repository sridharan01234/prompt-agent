import { StateGraph } from '@langchain/langgraph';
import { ChatOpenAI } from '@langchain/openai';
import { ToolNode } from '@langchain/langgraph/prebuilt';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { AgentState } from './state';
import { createMCPTools } from './tools';
import { MCPClientInterface } from '../services/MCPClient';

export const createAgentGraph = (mcpClient: MCPClientInterface, modelName: string = 'gpt-4o') => {
  // 1. Initialize Tools
  const tools = createMCPTools(mcpClient);
  const toolNode = new ToolNode(tools);

  // 2. Initialize Model
  const model = new ChatOpenAI({
    modelName,
    temperature: 0,
  }).bindTools(tools);

  // 3. Define Nodes
  const callModel = async (state: typeof AgentState.State) => {
    const { messages, context } = state;
    
    // Prepend system message if not present (or just rely on the prompt)
    // We can inject the context into the system message
    const systemMessage = new SystemMessage(`You are an expert coding assistant. 
Your goal is to enhance a user's prompt by adding relevant external knowledge and best practices.
You have access to tools to search the web (Firecrawl) and retrieve documentation (Upstash).
Use the provided context to guide your tool selection.

Context:
${context}

When you have gathered enough information, provide the FINAL ENHANCED PROMPT in a clear markdown format.
Do not just answer the user's question; your output must be the *enhanced prompt* itself, ready for a downstream agent.`);

    const response = await model.invoke([systemMessage, ...messages]);
    return { messages: [response] };
  };

  const shouldContinue = (state: typeof AgentState.State) => {
    const lastMessage = state.messages[state.messages.length - 1];
    if (lastMessage.additional_kwargs?.tool_calls?.length) {
      return 'tools';
    }
    return '__end__';
  };

  // 4. Define Graph
  const workflow = new StateGraph(AgentState)
    .addNode('agent', callModel)
    .addNode('tools', toolNode)
    .addEdge('__start__', 'agent')
    .addConditionalEdges('agent', shouldContinue)
    .addEdge('tools', 'agent');

  return workflow.compile();
};
