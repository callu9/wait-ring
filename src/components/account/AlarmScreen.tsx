"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { timeAgo } from "@/features/user/format";
import { deleteAlarm, readAlarm, readAllAlarms, unreadCount } from "@/features/user/state";
import { update, useAppState, useNow } from "@/features/user/useAppState";
import { LoginRequired } from "./LoginRequired";

export function AlarmScreen() {
  const state = useAppState();
  const now = useNow();
  const [message, setMessage] = useState("");

  return (
    <main className="pb-10">
      <PageHeader
        action={
          // 누른 뒤에도 버튼을 남겨 포커스가 사라지지 않게 한다.
          state.alarms.length > 0 && (
            <button
              aria-disabled={unreadCount(state) === 0}
              className="min-h-11 px-2 text-sm font-bold text-body underline aria-disabled:text-muted aria-disabled:no-underline"
              onClick={() => {
                if (unreadCount(state) === 0) return;
                update(readAllAlarms);
                setMessage("알림을 모두 읽음으로 표시했어요.");
              }}
              type="button"
            >
              모두 읽음
            </button>
          )
        }
        backHref="/"
        title="알림"
      />
      <p aria-live="polite" className="sr-only" role="status">
        {message}
      </p>
      <LoginRequired description="웨이팅 순서와 예약 소식은 로그인한 뒤에 받을 수 있어요.">
        {state.alarms.length === 0 ? (
          <EmptyState description="웨이팅을 등록하거나 예약하면 진행 상황을 알려드려요." icon="bell" title="받은 알림이 없어요" />
        ) : (
          <ul className="divide-y divide-line">
            {state.alarms.map((alarm) => (
              <li className="flex items-start pl-5 pr-2" key={alarm.id}>
                <Link className="flex min-w-0 flex-1 gap-3 py-4" href={alarm.href} onClick={() => update((current) => readAlarm(current, alarm.id))}>
                  <span aria-hidden="true" className={`mt-2 size-2 shrink-0 rounded-full ${alarm.read ? "bg-line" : "bg-brand"}`} />
                  <span className="min-w-0">
                    <span className={`block ${alarm.read ? "font-medium text-body" : "font-bold text-ink"}`}>
                      {alarm.title}
                      {!alarm.read && <span className="sr-only"> (안 읽음)</span>}
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">{alarm.body}</span>
                    <span className="mt-1 block text-xs text-muted">{timeAgo(alarm.createdAt, now)}</span>
                  </span>
                </Link>
                <IconButton
                  aria-label={`${alarm.title} 알림 삭제`}
                  className="mt-1.5 text-muted"
                  onClick={(event) => {
                    // 지워질 버튼에 포커스가 남지 않게 이웃 알림으로, 마지막 알림이면 뒤로가기 버튼으로 먼저 옮긴다.
                    const item = event.currentTarget.closest("li");
                    const neighbor = (item?.nextElementSibling ?? item?.previousElementSibling)?.querySelector("a");
                    (neighbor ?? document.querySelector<HTMLElement>("main button"))?.focus();
                    update((current) => deleteAlarm(current, alarm.id));
                    // 남은 개수를 넣어, 연달아 지워도 문구가 달라져 다시 읽히게 한다.
                    setMessage(`알림을 삭제했어요. 남은 알림 ${state.alarms.length - 1}개.`);
                  }}
                >
                  <Icon className="size-[18px]" name="trash" />
                </IconButton>
              </li>
            ))}
          </ul>
        )}
      </LoginRequired>
    </main>
  );
}
