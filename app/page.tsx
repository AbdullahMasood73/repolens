import Link from "next/link";
import { ArrowRight, Blocks, FileCode2, Github, MessagesSquare, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";

const features = [
  [MessagesSquare, "Codebase Q&A", "Ask implementation questions in natural language and get grounded answers."],
  [FileCode2, "File and line citations", "Trace every answer back to the exact source files and line ranges."],
  [Blocks, "Architecture onboarding", "Understand unfamiliar systems, major modules, and practical next steps."]
] as const;

export default function Home() {
  return <main className="min-h-screen overflow-hidden grid-bg">
    <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6"><Logo /><div className="flex gap-2"><Link href="/about" className="button-secondary">About</Link><Link href="/auth/sign-in" className="button">Sign in <ArrowRight className="size-4" /></Link></div></nav>
    <section className="relative mx-auto max-w-6xl px-5 pb-24 pt-24 text-center">
      <div className="absolute left-1/2 top-10 -z-10 h-80 w-80 -translate-x-1/2 rounded-full bg-brand/25 blur-[100px]" />
      <p className="eyebrow mb-5"><Sparkles className="mr-2 inline size-4" />AI codebase intelligence</p>
      <h1 className="mx-auto max-w-4xl text-5xl font-semibold tracking-tight sm:text-7xl">Paste a GitHub repo.<br /><span className="bg-gradient-to-r from-violet-400 to-cyan bg-clip-text text-transparent">Understand the code.</span></h1>
      <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-muted">RepoLens indexes source code and documentation, then answers developer questions with precise file-level citations.</p>
      <div className="mt-10 flex justify-center gap-3"><Link href="/auth/sign-up" className="button px-6 py-3">Start exploring <ArrowRight className="size-4" /></Link><a href="https://github.com" className="button-secondary px-6 py-3"><Github className="size-4" />Public repos supported</a></div>
    </section>
    <section className="mx-auto grid max-w-6xl gap-4 px-5 pb-24 md:grid-cols-3">{features.map(([Icon, title, text]) => <article key={title} className="card p-7"><Icon className="mb-8 size-7 text-cyan" /><h2 className="text-lg font-semibold">{title}</h2><p className="mt-3 text-sm leading-6 text-muted">{text}</p></article>)}</section>
  </main>;
}
