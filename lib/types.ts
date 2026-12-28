export type RepositoryStatus = "pending" | "indexing" | "ready" | "failed";

export interface Repository {
  id: string;
  github_url: string;
  owner: string;
  repo: string;
  branch: string;
  name: string;
  description: string | null;
  default_branch: string | null;
  status: RepositoryStatus;
  error_message: string | null;
  total_files: number;
  indexed_files: number;
  total_chunks: number;
  last_indexed_at: string | null;
  created_at: string;
}

export interface Citation {
  path: string;
  language: string | null;
  startLine: number;
  endLine: number;
  excerpt: string;
  similarity: number;
}

export interface CodeChunk {
  content: string;
  startLine: number;
  endLine: number;
  tokenCount: number;
}
