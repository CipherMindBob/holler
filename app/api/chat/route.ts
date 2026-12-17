// The site's AI. It can list, read and save pages. Saving commits to GitHub,
// which makes Vercel rebuild and redeploy the site.
import {
    streamText,
    tool,
    isStepCount,
    convertToModelMessages,
    createUIMessageStreamResponse,
    toUIMessageStream,
    type UIMessage,
  } from "ai";
  import { anthropic } from "@ai-sdk/anthropic";
  import { z } from "zod";
  import { PageSchema, SlugSchema } from "@/blocks/schemas";
  import { listPageSlugs, readPageFile, writePageFile } from "@/lib/github";
  
  export const maxDuration = 60;
  
  const INSTRUCTIONS = `You are the editor for this website. You help a non-technical owner change their site by chat.
  
  How the site works:
  - Every page is JSON: a title, an optional description and an ordered list of blocks.
  - The only blocks that exist are "hero" and "text". Never invent other block types.
  - The homepage's slug is "home". Other slugs become URLs: slug "pricing" -> /pricing.
  
  How to work:
  - Before editing an existing page, call getPage and change only what was asked.
  - Saving publishes the change. The site rebuilds, so it is live in about a minute.
  - If a request needs a block that doesn't exist (a form, images, pricing table), say so plainly and offer the closest thing you can build.
  - Keep replies short and friendly. After saving, give the page's URL.`;
  
  export async function POST(req: Request) {
    const { messages, password }: { messages: UIMessage[]; password?: string } = await req.json();
  
    if (!process.env.CHAT_PASSWORD || password !== process.env.CHAT_PASSWORD) {
      return new Response("Wrong or missing password", { status: 401 });
    }
  
    const result = streamText({
      model: anthropic(process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5-5"),
      instructions: INSTRUCTIONS,
      messages: await convertToModelMessages(messages),
      stopWhen: isStepCount(6),
      tools: {
        listPages: tool({
          description: "List the slugs of all pages on the site.",
          inputSchema: z.object({}),
          execute: async () => ({ slugs: await listPageSlugs() }),
        }),
        getPage: tool({
          description: "Read a page's current JSON.",
          inputSchema: z.object({ slug: SlugSchema }),
          execute: async ({ slug }) => (await readPageFile(slug)) ?? { error: "No page with that slug" },
        }),
        savePage: tool({
          description:
            "Create or replace a page and publish it. Sends the full page, not a partial edit. Goes live after a ~1 minute rebuild.",
          inputSchema: z.object({ slug: SlugSchema, page: PageSchema }),
          execute: async ({ slug, page }) => {
            const url = slug === "home" ? "/" : `/${slug}`;
            const res = await writePageFile(slug, page, `chat: update ${url}`);
            return { ...res, url, note: "Rebuilding. Live in about a minute." };
          },
        }),
      },
    });
  
    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    });
  }