import { Logo } from "@/components/logo";

export default function AboutPage() {
  return <main className="min-h-screen grid-bg"><div className="mx-auto max-w-3xl px-5 py-10"><Logo /><section className="card mt-16 p-8 sm:p-12"><p className="eyebrow">Portfolio engineering</p><h1 className="mt-4 text-4xl font-semibold">Built to make unfamiliar codebases legible.</h1><p className="mt-6 leading-8 text-muted">RepoLens demonstrates RAG, vector search, embeddings, GitHub API integration, code chunking, citation-grounded generation, Supabase auth and RLS, and production-style full-stack engineering.</p></section></div></main>;
}
