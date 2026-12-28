"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Github, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

export function NewRepositoryForm() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  async function submit(formData: FormData) {
    setLoading(true);
    const response = await fetch("/api/repositories", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ githubUrl: formData.get("githubUrl"), branch: formData.get("branch") || undefined }) });
    const body = await response.json();
    if (!response.ok) { setLoading(false); toast.error(body.error); return; }
    router.push(`/dashboard/repos/${body.id}`);
  }
  return <form action={submit} className="card mt-8 max-w-2xl p-7"><Github className="size-8 text-cyan" /><label className="mt-6 block text-sm font-medium">GitHub repository URL<input name="githubUrl" required type="url" className="input mt-2" placeholder="https://github.com/owner/repository" /></label><label className="mt-5 block text-sm font-medium">Branch <span className="font-normal text-muted">(optional)</span><input name="branch" className="input mt-2" placeholder="Defaults to repository default branch" /></label><p className="mt-5 text-xs leading-5 text-muted">RepoLens indexes up to 300 supported text/code files, with a maximum size of 200KB each.</p><button disabled={loading} className="button mt-6">{loading ? <LoaderCircle className="size-4 animate-spin" /> : <Github className="size-4" />}{loading ? "Creating..." : "Create and index"}</button></form>;
}
