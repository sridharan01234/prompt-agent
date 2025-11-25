This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font),## Configuration

The application uses **LangGraph** to orchestrate the prompt enhancement process. It requires an OpenAI API Key to function as an autonomous agent.

1. Create a `.env.local` file in the root directory:
   ```bash
   OPENAI_API_KEY=sk-...
   ```
2. If no key is provided, the system falls back to a heuristic mode.

## Features

- **LangGraph Agent**: Autonomous decision-making for tool usage.
- **MCP Integration**:
    - **Firecrawl**: Uses `firecrawl_search` and `firecrawl_scrape` for web knowledge.
    - **Upstash Context**: Uses `upstash_retrieve` for documentation and context.
- **Prompt Enhancement**: Merges user prompt, context, and external knowledge. API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
