import "server-only";
import { embedQuery } from "@/lib/embeddings";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { Citation } from "@/lib/types";

export async function retrieveRelevantChunks(repositoryId: string, query: string) {
  const queryEmbedding = await embedQuery(query);
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.rpc("match_code_chunks", {
    query_embedding: queryEmbedding,
    repo_id: repositoryId,
    match_count: 8,
    similarity_threshold: 0.2
  });
  if (error) throw new Error(`Vector search failed: ${error.message}`);
  return (data ?? []) as Array<{
    chunk_id: string; path: string; language: string | null; start_line: number; end_line: number; content: string; similarity: number;
  }>;
}

export function chunksToCitations(chunks: Awaited<ReturnType<typeof retrieveRelevantChunks>>): Citation[] {
  return chunks.map((chunk) => ({
    path: chunk.path,
    language: chunk.language,
    startLine: chunk.start_line,
    endLine: chunk.end_line,
    excerpt: chunk.content.slice(0, 240),
    similarity: chunk.similarity
  }));
}
