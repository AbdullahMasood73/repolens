import Link from "next/link";
import { ArrowUpRight, Database, FileCode2, Plus } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import type { Repository } from "@/lib/types";

export default async function DashboardPage() {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("repositories").select("*").order("created_at", { ascending: false });
  const repositories = (data ?? []) as Repository[];
  return <><div className="flex items-end justify-between"><div><p className="eyebrow">Your workspace</p><h1 className="mt-3 text-3xl font-semibold">Repositories</h1><p className="mt-2 text-muted">Index a codebase, then ask it useful questions.</p></div><Link href="/dashboard/new" className="button"><Plus className="size-4" />Index new repository</Link></div>
    {repositories.length === 0 ? <div className="card mt-10 flex flex-col items-center py-20 text-center"><Database className="size-10 text-brand" /><h2 className="mt-5 text-xl font-semibold">No repositories yet</h2><p className="mt-2 max-w-sm text-sm text-muted">Add a public GitHub repository to create your first searchable codebase.</p><Link href="/dashboard/new" className="button mt-6">Index a repository</Link></div>
      : <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{repositories.map((repo) => <Link key={repo.id} href={`/dashboard/repos/${repo.id}`} className="card p-6 transition hover:-translate-y-1 hover:border-brand/50"><div className="flex items-center justify-between"><FileCode2 className="size-6 text-cyan" /><StatusBadge status={repo.status} /></div><h2 className="mt-6 text-lg font-semibold">{repo.name}</h2><p className="mt-1 truncate text-sm text-muted">{repo.owner}/{repo.repo}</p><div className="mt-6 grid grid-cols-2 gap-3 text-sm"><span><b>{repo.indexed_files}</b><small className="ml-1 text-muted">files</small></span><span><b>{repo.total_chunks}</b><small className="ml-1 text-muted">chunks</small></span></div><div className="mt-5 flex items-center justify-between border-t pt-4 text-xs text-muted"><span>Indexed {formatDate(repo.last_indexed_at)}</span><ArrowUpRight className="size-4" /></div></Link>)}</div>}
  </>;
}
