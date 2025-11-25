import { MCPTool, MCPToolResult } from '../types';
import { logger } from '../utils/logger';

export interface MCPClientInterface {
  listTools(): Promise<MCPTool[]>;
  callTool(name: string, args: Record<string, any>): Promise<MCPToolResult>;
}

export class MultiSourceMCPClient implements MCPClientInterface {
  private clients: MCPClientInterface[] = [];

  constructor(clients: MCPClientInterface[]) {
    this.clients = clients;
  }

  async listTools(): Promise<MCPTool[]> {
    const allTools: MCPTool[] = [];
    for (const client of this.clients) {
      try {
        const tools = await client.listTools();
        allTools.push(...tools);
      } catch (error) {
        logger.error('Failed to list tools from a client', error);
      }
    }
    return allTools;
  }

  async callTool(name: string, args: Record<string, any>): Promise<MCPToolResult> {
    for (const client of this.clients) {
      try {
        const tools = await client.listTools();
        if (tools.find(t => t.name === name)) {
            return await client.callTool(name, args);
        }
      } catch (error) {
        // Continue to next client
      }
    }
    throw new Error(`Tool ${name} not found in any connected clients`);
  }
}

export class MockMCPClient implements MCPClientInterface {
  async listTools(): Promise<MCPTool[]> {
    return [
      {
        name: 'firecrawl_search',
        description: 'Search the web using Firecrawl.',
      },
      {
        name: 'firecrawl_scrape',
        description: 'Scrape a URL using Firecrawl.',
      },
      {
        name: 'upstash_retrieve',
        description: 'Retrieve context/documentation using Upstash Context7.',
      },
    ];
  }

  async callTool(name: string, args: Record<string, any>): Promise<MCPToolResult> {
    const query = args.query || args.url || 'general';
    
    if (name === 'firecrawl_search') {
      return {
        content: [
          {
            type: 'text',
            text: `[Firecrawl Search] Results for "${query}":\n- Official Docs: https://example.com/docs\n- Blog Post: Best practices for ${query}`,
          },
        ],
      };
    }

    if (name === 'firecrawl_scrape') {
      return {
        content: [
          {
            type: 'text',
            text: `[Firecrawl Scrape] Content of ${args.url}:\n<h1>Documentation</h1>\n<p>Here are the details...</p>`,
          },
        ],
      };
    }

    if (name === 'upstash_retrieve') {
      return {
        content: [
          {
            type: 'text',
            text: `[Upstash Context] Relevant snippets for "${query}":\n1. "Use the new API v2 for better performance."\n2. "Avoid using deprecated function X."`,
          },
        ],
      };
    }

    throw new Error(`Tool ${name} not found`);
  }
}
