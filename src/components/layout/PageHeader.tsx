"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";

export function BackButton({ className, fallbackHref }: { fallbackHref: string; className?: string }) {
  const router = useRouter();

  return (
    <IconButton
      aria-label="뒤로가기"
      className={className}
      // 주소를 직접 열어 돌아갈 기록이 없으면 상위 화면으로 보낸다.
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallbackHref))}
    >
      <Icon name="back" />
    </IconButton>
  );
}

/** backHref 가 있으면 뒤로가기가 있는 하위 화면 머리말, 없으면 탭 첫 화면의 큰 제목. */
export function PageHeader({ action, backHref, title }: { title: string; backHref?: string; action?: ReactNode }) {
  if (!backHref) {
    return (
      <header className="flex min-h-16 items-center justify-between gap-3 px-5 pt-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h1>
        {action}
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-20 flex min-h-14 items-center gap-1 border-b border-line bg-surface/95 px-2 backdrop-blur">
      <BackButton fallbackHref={backHref} />
      <h1 className="min-w-0 flex-1 truncate text-[17px] font-bold text-ink">{title}</h1>
      {action && <div className="shrink-0 pr-2">{action}</div>}
    </header>
  );
}
