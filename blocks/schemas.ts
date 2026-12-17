// The contracts. This file is the single source of truth for what a page may contain.
// The AI's tools validate against these schemas, so it can only build pages
// out of blocks that exist, with the props those blocks expect.
import { z } from "zod";

export const HeroSchema = z.object({
  title: z.string().min(1).max(80).describe("Big headline"),
  subtitle: z.string().max(200).optional().describe("One or two sentences under the headline"),
  buttonText: z.string().max(30).optional(),
  buttonLink: z.string().startsWith("/").optional().describe("Internal link, e.g. /contact"),
});

export const TextSchema = z.object({
  heading: z.string().max(80).optional(),
  body: z.string().min(1).max(2000).describe("Plain text. Blank lines become new paragraphs."),
});

// Add new blocks here: one entry per block type.
export const BlockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("hero"), props: HeroSchema }),
  z.object({ type: z.literal("text"), props: TextSchema }),
]);

export const PageSchema = z.object({
  title: z.string().min(1).max(70).describe("Browser tab / SEO title"),
  description: z.string().max(160).optional().describe("SEO meta description"),
  blocks: z.array(BlockSchema).min(1),
});

export const SlugSchema = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words separated by dashes")
  .describe('URL path without slashes, e.g. "pricing". Use "home" for the homepage.');

export type Block = z.infer<typeof BlockSchema>;
export type Page = z.infer<typeof PageSchema>;