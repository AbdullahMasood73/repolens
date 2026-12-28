import { createHash } from "node:crypto";

const extensions = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".py", ".java", ".cpp", ".c", ".h", ".hpp", ".cs", ".go", ".rs",
  ".php", ".rb", ".swift", ".kt", ".html", ".css", ".scss", ".md", ".mdx", ".json", ".yaml", ".yml",
  ".toml", ".sql"
]);
const ignoredDirectories = /(^|\/)(node_modules|\.git|\.next|dist|build|coverage|vendor)(\/|$)/i;
const ignoredFiles = /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$|\.min\.(js|css)$|(\.generated\.|generated\/)/i;

export function parseGitHubUrl(value: string) {
  const url = new URL(value);
  if (url.hostname !== "github.com") throw new Error("URL must use github.com.");
  const [owner, repo, extra] = url.pathname.replace(/^\/|\/$/g, "").split("/");
  if (!owner || !repo || extra) throw new Error("Use a repository URL like https://github.com/owner/repo.");
  return { owner, repo: repo.replace(/\.git$/, "") };
}

export function detectLanguage(path: string) {
  const name = path.split("/").pop() ?? path;
  if (name === "Dockerfile") return "dockerfile";
  if (name === ".env.example") return "dotenv";
  const ext = name.includes(".") ? `.${name.split(".").pop()!.toLowerCase()}` : "";
  const map: Record<string, string> = {
    ".ts": "typescript", ".tsx": "typescript", ".js": "javascript", ".jsx": "javascript", ".py": "python",
    ".java": "java", ".cpp": "cpp", ".c": "c", ".h": "c", ".hpp": "cpp", ".cs": "csharp", ".go": "go",
    ".rs": "rust", ".php": "php", ".rb": "ruby", ".swift": "swift", ".kt": "kotlin", ".html": "html",
    ".css": "css", ".scss": "scss", ".md": "markdown", ".mdx": "markdown", ".json": "json", ".yaml": "yaml",
    ".yml": "yaml", ".toml": "toml", ".sql": "sql"
  };
  return map[ext] ?? "text";
}

export function shouldIndexFile(path: string, size = 0) {
  if (size > 200 * 1024 || ignoredDirectories.test(path) || ignoredFiles.test(path)) return false;
  const name = path.split("/").pop() ?? "";
  if (name === "Dockerfile" || name === ".env.example") return true;
  const ext = name.includes(".") ? `.${name.split(".").pop()!.toLowerCase()}` : "";
  return extensions.has(ext);
}

export function contentHash(content: string) {
  return createHash("sha256").update(content).digest("hex");
}

function headers() {
  return {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {})
  };
}

async function githubFetch<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: headers(), cache: "no-store" });
  if (!response.ok) {
    const remaining = response.headers.get("x-ratelimit-remaining");
    if (response.status === 403 && remaining === "0") {
      throw new Error("GitHub API rate limit reached. Add GITHUB_TOKEN and try again.");
    }
    throw new Error(`GitHub API error ${response.status}: ${await response.text()}`);
  }
  return response.json() as Promise<T>;
}

export interface GitHubTreeItem { path: string; type: "blob" | "tree"; size?: number; sha: string }

export function fetchRepoMetadata(owner: string, repo: string) {
  return githubFetch<{ name: string; description: string | null; default_branch: string }>(
    `https://api.github.com/repos/${owner}/${repo}`
  );
}

export async function fetchRepoTree(owner: string, repo: string, branch: string) {
  const data = await githubFetch<{ tree: GitHubTreeItem[]; truncated: boolean }>(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`
  );
  if (data.truncated) throw new Error("GitHub truncated this repository tree. RepoLens currently supports small-to-medium repositories.");
  return data.tree.filter((item) => item.type === "blob" && shouldIndexFile(item.path, item.size)).slice(0, 300);
}

export async function fetchFileContent(owner: string, repo: string, path: string, ref: string) {
  const response = await fetch(
    `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(ref)}/${path.split("/").map(encodeURIComponent).join("/")}`,
    { headers: process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}, cache: "no-store" }
  );
  if (!response.ok) throw new Error(`Could not fetch ${path} (${response.status}).`);
  return response.text();
}
