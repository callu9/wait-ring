import Link from "next/link";
import type { ReactNode } from "react";

export function KeywordLink({ children, href }: { children: ReactNode; href: string }) {
  return (
    <Link
      className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full bg-fill px-4 text-sm font-bold text-body transition-colors hover:bg-line"
      href={href}
    >
      {children}
    </Link>
  );
}
