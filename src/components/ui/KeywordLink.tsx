import Link from "next/link";
import type { ReactNode } from "react";

export function KeywordLink({ children, href }: { children: ReactNode; href: string }) {
  return <Link className="inline-flex min-h-11 items-center rounded-full bg-[var(--surface-warm)] px-4 text-sm font-bold text-[var(--primary)] transition-colors hover:bg-[#f7d8c7]" href={href}>{children}</Link>;
}
