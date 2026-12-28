"use client";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const [loading, setLoading] = useState(false);
  async function submit(formData: FormData) {
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));
    const result = mode === "sign-in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { data: { full_name: String(formData.get("name")) } } });
    setLoading(false);
    if (result.error) { toast.error(result.error.message); return; }
    toast.success(mode === "sign-in" ? "Welcome back." : "Account created. Check your email if confirmation is enabled.");
    location.href = "/dashboard";
  }
  return <form action={submit} className="card w-full max-w-md p-7">
    <h1 className="text-2xl font-semibold">{mode === "sign-in" ? "Welcome back" : "Create your account"}</h1>
    <p className="mt-2 text-sm text-muted">Your repositories and chat history remain private to your account.</p>
    {mode === "sign-up" && <label className="mt-6 block text-sm">Name<input required name="name" className="input mt-2" /></label>}
    <label className="mt-5 block text-sm">Email<input required type="email" name="email" className="input mt-2" /></label>
    <label className="mt-5 block text-sm">Password<input required minLength={8} type="password" name="password" className="input mt-2" /></label>
    <button disabled={loading} className="button mt-6 w-full">{loading ? "Working..." : mode === "sign-in" ? "Sign in" : "Sign up"}</button>
    <p className="mt-5 text-center text-sm text-muted">{mode === "sign-in" ? "New to RepoLens?" : "Already have an account?"} <Link className="text-cyan" href={mode === "sign-in" ? "/auth/sign-up" : "/auth/sign-in"}>{mode === "sign-in" ? "Create account" : "Sign in"}</Link></p>
  </form>;
}
