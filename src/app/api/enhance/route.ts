import { NextResponse } from 'next/server';
import { PromptEnhancer } from '../../../services/PromptEnhancer';
import { MockMCPClient } from '../../../services/MCPClient';
import { ToolQueryService } from '../../../services/ToolQueryService';
import { PromptRequest } from '../../../types';

// Initialize services (singleton-ish)
const mcpClient = new MockMCPClient();
const toolQueryService = new ToolQueryService();
const promptEnhancer = new PromptEnhancer(mcpClient, toolQueryService);

export async function POST(request: Request) {
  try {
    const body: PromptRequest = await request.json();

    if (!body.userPrompt || !body.context) {
      return NextResponse.json(
        { error: 'Missing userPrompt or context' },
        { status: 400 }
      );
    }

    const result = await promptEnhancer.enhance(body);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
