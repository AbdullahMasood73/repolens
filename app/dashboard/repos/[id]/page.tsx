import { notFound } from "next/navigation";
import { RepositoryWorkspace } from "@/components/repository-workspace";
import { requireUser } from "@/lib/supabase/server";
import type { Repository } from "@/lib/types";

export default async function RepositoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const [{ data: repository }, { data: files }, { data: chunks }, { data: sessions }] = await Promise.all([
    supabase.from("repositories").select("*").eq("id", id).single(),
    supabase.from("code_files").select("id,path,language,line_count,code_chunks(count)").eq("repository_id", id).order("path"),
    supabase.from("code_chunks").select("id,file_id,path,start_line,end_line,content").eq("repository_id", id).order("path").order("start_line"),
    supabase.from("chat_sessions").select("id").eq("repository_id", id).order("created_at", { ascending: false }).limit(1)
  ]);
  if (!repository) notFound();
  const sessionId = sessions?.[0]?.id;
  const { data: messages } = sessionId ? await supabase.from("chat_messages").select("*").eq("session_id", sessionId).order("created_at") : { data: [] };
  return <RepositoryWorkspace initialRepository={repository as Repository} files={files ?? []} chunks={chunks ?? []} messages={messages ?? []} />;
}
