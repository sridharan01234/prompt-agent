export interface Context {
  stack: string;
  knownState?: string;
  agentCapabilities?: string;
  styleConstraints?: string;
}

export interface PromptRequest {
  userPrompt: string;
  context: Context;
  additionalConstraints?: string;
}

export interface EnhancedPrompt {
  enhancedPrompt: string;
  explanation: string;
}

export interface MCPTool {
  name: string;
  description: string;
}

export interface MCPToolCall {
  toolName: string;
  arguments: Record<string, any>;
}

export interface MCPToolResult {
  content: Array<{ type: string; text: string }>;
}
