"use client";
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, FileCode2, LoaderCircle, MessageSquare, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import type { Citation, Repository } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/utils";

interface FileRow { id: string; path: string; language: string | null; line_count: number; code_chunks: { count: number }[] }
interface ChunkRow { id: string; file_id: string; path: string; start_line: number; end_line: number; content: string }
interface MessageRow { id: string; role: string; content: string; citations: Citation[]; created_at: string }

export function RepositoryWorkspace({ initialRepository, files, chunks, messages }: { initialRepository: Repository; files: FileRow[]; chunks: ChunkRow[]; messages: MessageRow[] }) {
  const [repo, setRepo] = useState(initialRepository);
  const [tab, setTab] = useState<"overview" | "chat" | "files" | "status">("overview");
  const [indexing, setIndexing] = useState(false);
  const [question, setQuestion] = useState("");
  const [filter, setFilter] = useState("");
  const [selectedFile, setSelectedFile] = useState<string>();
  const visibleFiles = useMemo(() => files.filter((file) => file.path.toLowerCase().includes(filter.toLowerCase())), [files, filter]);

  async function index() {
    if (indexing) return;
    setIndexing(true); setRepo((old) => ({ ...old, status: "indexing" }));
    const response = await fetch(`/api/repositories/${repo.id}/index`, { method: "POST" });
    const body = await response.json();
    if (!response.ok) toast.error(body.error); else toast.success("Repository indexed.");
    location.reload();
  }
  useEffect(() => { if (repo.status === "pending") void index(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const tabs = ["overview", "chat", "files", "status"] as const;
  return <><div className="flex flex-wrap items-start justify-between gap-5"><div><div className="flex items-center gap-3"><h1 className="text-3xl font-semibold">{repo.name}</h1><StatusBadge status={repo.status} /></div><a className="mt-2 inline-flex items-center gap-1 text-sm text-muted hover:text-cyan" href={repo.github_url} target="_blank">{repo.owner}/{repo.repo}<ExternalLink className="size-3" /></a></div><button onClick={index} disabled={indexing} className="button-secondary">{indexing ? <LoaderCircle className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}Re-index repository</button></div>
    <div className="mt-9 flex gap-1 border-b">{tabs.map((item) => <button key={item} onClick={() => setTab(item)} className={`px-4 py-3 text-sm capitalize ${tab === item ? "border-b-2 border-brand text-white" : "text-muted"}`}>{item === "status" ? "Indexing logs/status" : item}</button>)}</div>
    {tab === "overview" && <Overview repo={repo} onAsk={(q) => { setQuestion(q); setTab("chat"); }} />}
    {tab === "chat" && <Chat repo={repo} initialMessages={messages} initialQuestion={question} />}
    {tab === "files" && <section className="mt-7"><div className="relative max-w-xl"><Search className="absolute left-4 top-3.5 size-4 text-muted" /><input className="input pl-11" placeholder="Search indexed files..." value={filter} onChange={(e) => setFilter(e.target.value)} /></div><div className="card mt-4 overflow-hidden"><table className="w-full text-left text-sm"><thead className="bg-white/[.03] text-muted"><tr><th className="p-4">Path</th><th>Language</th><th>Lines</th><th>Chunks</th></tr></thead><tbody>{visibleFiles.map((file) => <tr onClick={() => setSelectedFile(file.id)} className="cursor-pointer border-t transition hover:bg-white/[.03]" key={file.id}><td className="p-4 font-mono text-xs text-cyan">{file.path}</td><td className="text-muted">{file.language}</td><td>{file.line_count}</td><td>{file.code_chunks?.[0]?.count ?? 0}</td></tr>)}</tbody></table></div>{selectedFile && <div className="card mt-4 p-5"><h2 className="font-semibold">Stored chunks</h2><div className="mt-4 grid gap-3">{chunks.filter((chunk) => chunk.file_id === selectedFile).map((chunk) => <article key={chunk.id} className="rounded-xl border bg-black/20 p-4"><p className="font-mono text-xs text-cyan">{chunk.path}:{chunk.start_line}-{chunk.end_line}</p><pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap text-xs leading-5 text-muted">{chunk.content}</pre></article>)}</div></div>}</section>}
    {tab === "status" && <section className="card mt-7 p-7"><h2 className="font-semibold">Indexing status</h2><dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3"><Stat label="Status" value={repo.status} /><Stat label="Progress" value={`${repo.indexed_files} / ${repo.total_files} files`} /><Stat label="Last indexed" value={formatDate(repo.last_indexed_at)} /></dl>{repo.error_message && <p className="mt-6 rounded-xl bg-red-400/10 p-4 text-sm text-red-300">{repo.error_message}</p>}</section>}
  </>;
}

function Stat({ label, value }: { label: string; value: string | number }) { return <div className="rounded-xl border p-4"><dt className="text-xs uppercase tracking-wider text-muted">{label}</dt><dd className="mt-2 font-semibold capitalize">{value}</dd></div>; }
function Overview({ repo, onAsk }: { repo: Repository; onAsk: (question: string) => void }) {
  const questions = ["Explain the architecture of this repo.", "Where is authentication handled?", "Which files control the main UI?", "Suggest 3 beginner-friendly features."];
  return <section className="mt-7 grid gap-5 lg:grid-cols-[1fr_.8fr]"><div className="card p-7"><p className="eyebrow">Repository snapshot</p><p className="mt-4 leading-7 text-muted">{repo.description || "No GitHub description is available for this repository."}</p><div className="mt-7 grid grid-cols-3 gap-3"><Stat label="Files" value={repo.indexed_files} /><Stat label="Chunks" value={repo.total_chunks} /><Stat label="Branch" value={repo.branch} /></div></div><div className="card p-7"><h2 className="font-semibold">Starter questions</h2><div className="mt-4 space-y-2">{questions.map((q) => <button key={q} onClick={() => onAsk(q)} className="w-full rounded-xl border p-3 text-left text-sm text-muted transition hover:border-brand hover:text-white">{q}</button>)}</div></div></section>;
}

function Chat({ repo, initialMessages, initialQuestion }: { repo: Repository; initialMessages: MessageRow[]; initialQuestion: string }) {
  const [messages, setMessages] = useState(initialMessages);
  const [value, setValue] = useState(initialQuestion);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>();
  async function send() {
    const message = value.trim(); if (!message || loading) return;
    setValue(""); setLoading(true); setMessages((old) => [...old, { id: crypto.randomUUID(), role: "user", content: message, citations: [], created_at: new Date().toISOString() }]);
    const response = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ repositoryId: repo.id, sessionId, message }) });
    if (!response.ok || !response.body) { const body = await response.json(); toast.error(body.error); setLoading(false); return; }
    setSessionId(response.headers.get("x-session-id") ?? sessionId);
    const citations = JSON.parse(decodeURIComponent(response.headers.get("x-citations") ?? "[]")) as Citation[];
    const id = crypto.randomUUID(); setMessages((old) => [...old, { id, role: "assistant", content: "", citations, created_at: new Date().toISOString() }]);
    const reader = response.body.getReader(); const decoder = new TextDecoder(); let text = "";
    while (true) { const { done, value: chunk } = await reader.read(); if (done) break; text += decoder.decode(chunk, { stream: true }); setMessages((old) => old.map((item) => item.id === id ? { ...item, content: text } : item)); }
    if (!text) toast.error("The model returned no answer. Check the server logs.");
    setLoading(false);
  }
  return <section className="mt-7 grid gap-4 lg:grid-cols-[1fr_280px]"><div className="card flex min-h-[600px] flex-col p-5"><div className="flex-1 space-y-5 overflow-y-auto">{messages.length === 0 && <div className="flex h-full flex-col items-center justify-center text-center text-muted"><MessageSquare className="size-9 text-brand" /><p className="mt-4">Ask a question about {repo.name}.</p></div>}{messages.map((message) => <div key={message.id} className={message.role === "user" ? "ml-auto max-w-[80%] rounded-2xl bg-brand p-4 text-sm" : "max-w-[90%] rounded-2xl bg-white/5 p-4 text-sm leading-7"}><p className="whitespace-pre-wrap">{message.content}</p>{message.citations?.length > 0 && <div className="mt-4 grid gap-2">{message.citations.slice(0, 4).map((citation) => <CitationCard key={`${citation.path}-${citation.startLine}`} repo={repo} citation={citation} />)}</div>}</div>)}</div><div className="mt-5 flex gap-2 border-t pt-5"><textarea className="input min-h-14 resize-none" placeholder="Ask how the codebase works..." value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }} /><button onClick={send} disabled={loading || repo.status !== "ready"} className="button">{loading ? <LoaderCircle className="size-4 animate-spin" /> : "Ask"}</button></div></div><aside className="card h-fit p-5"><h3 className="text-sm font-semibold">Grounded answers</h3><p className="mt-2 text-xs leading-5 text-muted">RepoLens retrieves up to 8 relevant chunks and refuses to invent answers beyond them.</p></aside></section>;
}
function CitationCard({ repo, citation }: { repo: Repository; citation: Citation }) {
  const url = `${repo.github_url}/blob/${repo.branch}/${citation.path}#L${citation.startLine}-L${citation.endLine}`;
  return <a href={url} target="_blank" className="rounded-xl border bg-black/20 p-3 transition hover:border-cyan"><div className="flex items-center gap-2 font-mono text-[11px] text-cyan"><FileCode2 className="size-3" />{citation.path}:{citation.startLine}-{citation.endLine}</div><p className="mt-2 line-clamp-2 text-xs text-muted">{citation.excerpt}</p></a>;
}
