"use client";
import { LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function SignOutButton() {
  return <button className="button-secondary" onClick={async () => { await createSupabaseBrowserClient().auth.signOut(); location.href = "/"; }}><LogOut className="size-4" />Sign out</button>;
}
