"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { getStore, waitMinutes } from "@/features/store/store";
import { activeWait, unreadCount } from "@/features/user/state";
import { useAppState } from "@/features/user/useAppState";

export function AlarmBell() {
  const unread = unreadCount(useAppState());

  return (
    <Link
      aria-label={unread > 0 ? `알림, 안 읽은 알림 ${unread}개` : "알림"}
      className="relative grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-fill"
      href="/alarm"
    >
      <Icon className="size-6" name="bell" />
      {unread > 0 && <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-brand ring-2 ring-surface" />}
    </Link>
  );
}

/** 진행 중인 웨이팅이 있으면 홈 맨 위에서 내 순서를 바로 보여 준다. */
export function HomeTicket() {
  const wait = activeWait(useAppState());
  const store = wait && getStore(wait.storeId);
  if (!wait || !store) return null;

  const called = wait.status === "called";

  return (
    <Link className="mx-5 mb-6 flex items-center gap-4 rounded-2xl bg-ink p-4 text-white" href="/my-wait">
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-ink">
        <Icon className="size-6" name={called ? "check" : "ticket"} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm text-white/70">
          {store.name} · 대기번호 {wait.number}번
        </span>
        <span className="mt-0.5 block text-lg font-bold">
          {called ? "입장 차례예요" : `내 앞 ${wait.ahead}팀 · 약 ${waitMinutes(wait.ahead, store)}분`}
        </span>
      </span>
      <Icon className="size-5 shrink-0 text-white/70" name="chevron" />
    </Link>
  );
}
