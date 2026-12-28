import Link from "next/link";
import { ScanSearch } from "lucide-react";

export function Logo() {
  return <Link href="/" className="flex items-center gap-2 font-semibold"><span className="rounded-lg bg-gradient-to-br from-brand to-cyan p-2"><ScanSearch className="size-4" /></span>RepoLens</Link>;
}
