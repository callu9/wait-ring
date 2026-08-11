import type { ReactNode } from "react";

export function EmptyState({ action, description, title }: { title: string; description: string; action?: ReactNode }) {
  return <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-5 py-8 text-center"><h2 className="font-bold text-[var(--text-strong)]">{title}</h2><p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{description}</p>{action && <div className="mt-5">{action}</div>}</section>;
}
