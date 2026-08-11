import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({ action, backHref, title }: { title: string; backHref?: string; action?: ReactNode }) {
  return <header className="flex min-h-14 items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-1">{backHref && <Link aria-label="뒤로가기" className="grid size-11 shrink-0 place-items-center rounded-full text-xl text-[var(--text-default)] hover:bg-[var(--surface-warm)]" href={backHref}>←</Link>}<h1 className="truncate text-2xl font-extrabold tracking-tight text-[var(--text-strong)]">{title}</h1></div>{action && <div className="shrink-0">{action}</div>}</header>;
}
