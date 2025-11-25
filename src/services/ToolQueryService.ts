import { PromptRequest, MCPToolCall } from '../types';
import { logger } from '../utils/logger';

export class ToolQueryService {
  generateQueries(request: PromptRequest): MCPToolCall[] {
    const queries: MCPToolCall[] = [];
    const { userPrompt, context } = request;
    const combinedText = `${userPrompt} ${context.stack || ''} ${context.knownState || ''}`.toLowerCase();

    // 1. Firecrawl: Search for high-level best practices and documentation
    if (context.stack) {
      queries.push({
        toolName: 'firecrawl_search',
        arguments: { query: `${context.stack} best practices 2025 documentation` },
      });
    }

    // 2. Upstash Context: Retrieve specific context/pitfalls
    // We assume Upstash Context is indexed with relevant dev docs
    if (context.stack) {
      queries.push({
        toolName: 'upstash_retrieve',
        arguments: { query: `common pitfalls and performance tips for ${context.stack}` },
      });
    }

    // 3. Specific User Intent
    if (combinedText.includes('performance') || combinedText.includes('slow')) {
      queries.push({
        toolName: 'firecrawl_search',
        arguments: { query: `${context.stack} performance optimization techniques` },
      });
    }

    if (combinedText.includes('security') || combinedText.includes('auth')) {
      queries.push({
        toolName: 'upstash_retrieve',
        arguments: { query: 'security vulnerabilities and authentication patterns' },
      });
    }

    // Default fallback
    if (queries.length === 0 && userPrompt) {
       queries.push({
        toolName: 'firecrawl_search',
        arguments: { query: `best practices for: ${userPrompt}` },
      });
    }

    logger.info(`Generated ${queries.length} tool queries`, queries);
    return queries;
  }
}
