import "server-only";
import { embedTexts } from "@/lib/embeddings";
import { contentHash, detectLanguage, fetchFileContent, fetchRepoMetadata, fetchRepoTree } from "@/lib/github";
import { chunkFileContent } from "@/lib/rag/chunk";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function indexRepository(repositoryId: string, userId: string) {
  const admin = createSupabaseAdminClient();
  const { data: repository, error: repoError } = await admin.from("repositories").select("*").eq("id", repositoryId).eq("user_id", userId).single();
  if (repoError || !repository) throw new Error("Repository not found.");

  await admin.from("repositories").update({ status: "indexing", error_message: null }).eq("id", repositoryId);
  try {
    const metadata = await fetchRepoMetadata(repository.owner, repository.repo);
    const branch = repository.branch || metadata.default_branch;
    const tree = await fetchRepoTree(repository.owner, repository.repo, branch);
    const { data: existing } = await admin.from("code_files").select("id,path,content_hash").eq("repository_id", repositoryId);
    const existingByPath = new Map((existing ?? []).map((file) => [file.path, file]));
    const incomingPaths = new Set(tree.map((item) => item.path));
    const removed = (existing ?? []).filter((file) => !incomingPaths.has(file.path)).map((file) => file.id);
    if (removed.length) await admin.from("code_files").delete().in("id", removed);

    let indexed = 0;
    for (const item of tree) {
      const content = await fetchFileContent(repository.owner, repository.repo, item.path, branch);
      if (content.includes("\u0000")) continue;
      const hash = contentHash(content);
      if (existingByPath.get(item.path)?.content_hash === hash) { indexed++; continue; }

      const language = detectLanguage(item.path);
      const lines = content.replace(/\r\n/g, "\n").split("\n");
      const { data: file, error: fileError } = await admin.from("code_files").upsert({
        repository_id: repositoryId,
        path: item.path,
        language,
        size_bytes: item.size ?? content.length,
        sha: item.sha,
        content_hash: null, // set once every chunk is saved, so a failed run is retried
        line_count: lines.length
      }, { onConflict: "repository_id,path" }).select("id").single();
      if (fileError || !file) throw new Error(`Could not save ${item.path}: ${fileError?.message}`);
      await admin.from("code_chunks").delete().eq("file_id", file.id);

      const chunks = chunkFileContent(content, item.path, language);
      for (let offset = 0; offset < chunks.length; offset += 32) {
        const batch = chunks.slice(offset, offset + 32);
        const embeddings = await embedTexts(batch.map((chunk) => `File: ${item.path}\nLanguage: ${language}\n${chunk.content}`));
        const { error } = await admin.from("code_chunks").insert(batch.map((chunk, index) => ({
          repository_id: repositoryId,
          file_id: file.id,
          path: item.path,
          language,
          start_line: chunk.startLine,
          end_line: chunk.endLine,
          content: chunk.content,
          token_count: chunk.tokenCount,
          embedding: embeddings[index]
        })));
        if (error) throw new Error(`Could not save chunks for ${item.path}: ${error.message}`);
      }
      const { error: hashError } = await admin.from("code_files").update({ content_hash: hash }).eq("id", file.id);
      if (hashError) throw new Error(`Could not finish ${item.path}: ${hashError.message}`);
      indexed++;
      await admin.from("repositories").update({ total_files: tree.length, indexed_files: indexed }).eq("id", repositoryId);
    }

    const { count } = await admin.from("code_chunks").select("*", { count: "exact", head: true }).eq("repository_id", repositoryId);
    await admin.from("repositories").update({
      name: metadata.name,
      description: metadata.description,
      default_branch: metadata.default_branch,
      branch,
      status: "ready",
      total_files: tree.length,
      indexed_files: indexed,
      total_chunks: count ?? 0,
      last_indexed_at: new Date().toISOString(),
      error_message: null
    }).eq("id", repositoryId);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Indexing failed.";
    await admin.from("repositories").update({ status: "failed", error_message: message }).eq("id", repositoryId);
    throw error;
  }
}
