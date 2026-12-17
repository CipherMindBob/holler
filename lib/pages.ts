// Reads page JSON from content/pages at BUILD time. Pages are static, so a
// change only appears after the chat commits to GitHub and Vercel rebuilds.
import fs from "node:fs";
import path from "node:path";
import { PageSchema, type Page } from "@/blocks/schemas";

const PAGES_DIR = path.join(process.cwd(), "content", "pages");

export function listSlugs(): string[] {
  return fs
    .readdirSync(PAGES_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(/\.json$/, ""));
}

export function getPage(slug: string): Page | null {
  const file = path.join(PAGES_DIR, `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  // parse() throws on invalid content, so a bad page fails the build
  // and Vercel keeps the last good deployment live.
  return PageSchema.parse(JSON.parse(fs.readFileSync(file, "utf8")));
}