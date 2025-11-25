import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import { MCPClientInterface } from '../services/MCPClient';

export const createMCPTools = (mcpClient: MCPClientInterface) => {
  return [
    new DynamicStructuredTool({
      name: 'firecrawl_search',
      description: 'Search the web for best practices, documentation, and guides.',
      schema: z.object({
        query: z.string().describe('The search query, e.g., "React best practices 2025"'),
      }),
      func: async ({ query }) => {
        try {
          const result = await mcpClient.callTool('firecrawl_search', { query });
          return result.content.map((c) => c.text).join('\n');
        } catch (error: any) {
          return `Error: ${error.message}`;
        }
      },
    }),
    new DynamicStructuredTool({
      name: 'upstash_retrieve',
      description: 'Retrieve specific context, pitfalls, and performance tips from documentation.',
      schema: z.object({
        query: z.string().describe('The retrieval query, e.g., "common pitfalls in React"'),
      }),
      func: async ({ query }) => {
        try {
          const result = await mcpClient.callTool('upstash_retrieve', { query });
          return result.content.map((c) => c.text).join('\n');
        } catch (error: any) {
          return `Error: ${error.message}`;
        }
      },
    }),
  ];
};
