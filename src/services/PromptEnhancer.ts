import { PromptRequest, EnhancedPrompt, MCPToolResult } from '../types';
import { MCPClientInterface } from './MCPClient';
import { ToolQueryService } from './ToolQueryService';
import { createAgentGraph } from '../agent/graph';
import { HumanMessage } from '@langchain/core/messages';
import { logger } from '../utils/logger';

export class PromptEnhancer {
    constructor(
        private mcpClient: MCPClientInterface,
        private toolQueryService: ToolQueryService
    ) { }

    async enhance(request: PromptRequest): Promise<EnhancedPrompt> {
        logger.info('Starting prompt enhancement with LangGraph Agent', { request });

        try {
            if (!process.env.OPENAI_API_KEY) {
                throw new Error('OPENAI_API_KEY not found');
            }

            // Initialize Agent
            const app = createAgentGraph(this.mcpClient);

            // Prepare Input
            const contextStr = `
Stack: ${request.context.stack}
Known State: ${request.context.knownState || 'None'}
Capabilities: ${request.context.agentCapabilities || 'Standard'}
Constraints: ${request.context.styleConstraints || 'None'}
Additional: ${request.additionalConstraints || 'None'}
`;

            const inputs = {
                messages: [new HumanMessage(request.userPrompt)],
                context: contextStr,
            };

            // Run Agent
            const finalState = await app.invoke(inputs);
            const lastMessage = finalState.messages[finalState.messages.length - 1];
            const enhancedPromptContent = lastMessage.content as string;

            // Extract Tool Usage for Explanation
            const toolCalls = finalState.messages
                .filter((m: any) => m.additional_kwargs?.tool_calls)
                .flatMap((m: any) => m.additional_kwargs.tool_calls)
                .map((tc: any) => tc.function.name);

            const explanation = `Agent used tools: ${[...new Set(toolCalls)].join(', ') || 'None'}. Generated enhanced prompt based on context and tool outputs.`;

            return {
                enhancedPrompt: enhancedPromptContent,
                explanation,
            };

        } catch (error) {
            logger.error('Agent failed, falling back to heuristic logic', error);
            return this.fallbackEnhance(request);
        }
    }

    private async fallbackEnhance(request: PromptRequest): Promise<EnhancedPrompt> {
        logger.info('Running fallback heuristic enhancement');

        // 1. Generate Tool Queries
        const toolCalls = this.toolQueryService.generateQueries(request);

        // 2. Execute Tool Calls (in parallel)
        const toolResults: { call: any; result: MCPToolResult }[] = [];

        await Promise.all(
            toolCalls.map(async (call) => {
                try {
                    const result = await this.mcpClient.callTool(call.toolName, call.arguments);
                    toolResults.push({ call, result });
                } catch (error) {
                    logger.error(`Failed to call tool ${call.toolName}`, error);
                }
            })
        );

        // 3. Aggregate Knowledge
        const externalKnowledge = toolResults
            .map((item) => {
                const content = item.result.content.map((c) => c.text).join('\n');
                return `### Knowledge from ${item.call.toolName} ("${item.call.arguments.query}"):\n${content}`;
            })
            .join('\n\n');

        // 4. Construct Enhanced Prompt
        const enhancedPrompt = this.formatEnhancedPrompt(request, externalKnowledge);

        // 5. Generate Explanation
        const explanation = `[Fallback] Enhanced prompt with ${toolResults.length} external insights. Queries made: ${toolCalls.map(c => c.arguments.query).join(', ')}.`;

        return {
            enhancedPrompt,
            explanation,
        };
    }

    private formatEnhancedPrompt(request: PromptRequest, externalKnowledge: string): string {
        return `
# Enhanced Task: ${request.userPrompt}

## Context
- **Stack**: ${request.context.stack}
- **Current State**: ${request.context.knownState || 'Not specified'}
- **Capabilities**: ${request.context.agentCapabilities || 'Standard'}
- **Constraints**: ${request.context.styleConstraints || 'None'}
${request.additionalConstraints ? `- **Additional**: ${request.additionalConstraints}` : ''}

## External Knowledge & Best Practices
${externalKnowledge || 'No specific external knowledge found.'}

## Task Instructions
1. Analyze the requirements and the provided context.
2. Apply the best practices listed above.
3. ${request.userPrompt}

## Success Criteria
- The solution must adhere to the specified stack and constraints.
- Code should be clean, modular, and well-documented.
- Avoid common pitfalls identified in the external knowledge section.

## Avoid
- Hardcoding sensitive values.
- Ignoring error handling.
- ${request.context.styleConstraints ? `Violating style: ${request.context.styleConstraints}` : 'Generic implementations.'}
`;
    }
}
