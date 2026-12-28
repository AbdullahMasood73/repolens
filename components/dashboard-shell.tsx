import Link from "next/link";
import { Github, LayoutDashboard, Plus } from "lucide-react";
import { Logo } from "@/components/logo";
import { SignOutButton } from "@/components/sign-out-button";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen grid-bg">
    <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Logo /><nav className="flex items-center gap-2">
          <Link className="button-secondary" href="/dashboard"><LayoutDashboard className="size-4" />Dashboard</Link>
          <Link className="button" href="/dashboard/new"><Plus className="size-4" />Index repo</Link>
          <SignOutButton />
        </nav>
      </div>
    </header>
    <main className="mx-auto max-w-7xl px-5 py-10">{children}</main>
    <footer className="mx-auto flex max-w-7xl items-center gap-2 px-5 py-8 text-xs text-muted"><Github className="size-4" />Built for developer onboarding.</footer>
  </div>;
}
