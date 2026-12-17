// Server-only helpers that read and write page files in the GitHub repo.
// A write = a commit to the production branch = Vercel redeploys automatically.
import { Octokit } from "@octokit/rest";

const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });
const [owner, repo] = (process.env.GITHUB_REPO ?? "/").split("/");
const branch = process.env.GITHUB_BRANCH ?? "main";
const DIR = "content/pages";

async function getFile(path: string) {
  try {
    const { data } = await octokit.repos.getContent({ owner, repo, path, ref: branch });
    if (Array.isArray(data) || data.type !== "file") return null;
    return { sha: data.sha, text: Buffer.from(data.content, "base64").toString("utf8") };
  } catch (err) {
    if ((err as { status?: number }).status === 404) return null;
    throw err;
  }
}

export async function listPageSlugs(): Promise<string[]> {
  const { data } = await octokit.repos.getContent({ owner, repo, path: DIR, ref: branch });
  if (!Array.isArray(data)) return [];
  return data.filter((f) => f.name.endsWith(".json")).map((f) => f.name.replace(/\.json$/, ""));
}

export async function readPageFile(slug: string): Promise<unknown | null> {
  const file = await getFile(`${DIR}/${slug}.json`);
  return file ? JSON.parse(file.text) : null;
}

export async function writePageFile(slug: string, page: unknown, message: string) {
  const path = `${DIR}/${slug}.json`;
  const existing = await getFile(path); // need its sha to update an existing file
  const { data } = await octokit.repos.createOrUpdateFileContents({
    owner,
    repo,
    branch,
    path,
    message,
    sha: existing?.sha,
    content: Buffer.from(JSON.stringify(page, null, 2) + "\n").toString("base64"),
  });
  return { commit: data.commit.sha?.slice(0, 7), created: !existing };
}