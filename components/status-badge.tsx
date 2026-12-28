import type { RepositoryStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: RepositoryStatus }) {
  const styles = { ready: "bg-emerald-400/10 text-emerald-300", indexing: "bg-cyan/10 text-cyan", pending: "bg-amber-400/10 text-amber-300", failed: "bg-red-400/10 text-red-300" };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[status]}`}>{status}</span>;
}
