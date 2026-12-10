"use client";

import Link from "next/link";
import { useState } from "react";
import { LoginRequired } from "@/components/account/LoginRequired";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { StoresNotice } from "@/components/store/StoresNotice";
import type { Store } from "@/features/store/store";
import { dateLabel, dateTimeLabel, partyLabel } from "@/features/user/format";
import { pastReservations } from "@/features/user/state";
import { useStores } from "@/features/store/useStores";
import { useAppState, useNow } from "@/features/user/useAppState";
import { useWaits } from "@/features/waiting/useWaits";
import { ReviewSheet } from "./ReviewSheet";

type Tab = "wait" | "reserve";
type HistoryItem = { id: string; store: Store; detail: string; visited: boolean };
const PANEL_ID = "history-panel";

function HistoryList({ emptyTitle, items, onReview }: { items: HistoryItem[]; emptyTitle: string; onReview: (item: HistoryItem) => void }) {
  const { reviews } = useAppState();

  if (items.length === 0) {
    return <EmptyState description="방문을 마치거나 취소한 건이 여기에 쌓여요." icon="clock" title={emptyTitle} />;
  }

  return (
    <ul className="animate-fade divide-y divide-line">
      {items.map((item) => {
        const reviewed = reviews.some((review) => review.visitId === item.id);
        return (
          <li className="py-4" key={item.id}>
            <div className="flex items-center gap-3.5">
              <Link aria-label={`${item.store.name} 매장 보기`} className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-fill" href={`/store/${item.store.id}`}>
                <Photo alt="" className="object-cover" fill sizes="56px" src={item.store.images[0]} />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-ink">{item.store.name}</p>
                <p className="mt-0.5 text-sm text-muted">{item.detail}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${item.visited ? "bg-ok-soft text-ok" : "bg-fill text-muted"}`}>
                {item.visited ? "방문 완료" : "취소"}
              </span>
            </div>
            {item.visited &&
              (reviewed ? (
                <p className="mt-3 flex items-center gap-1 text-sm font-bold text-muted">
                  <Icon className="size-4" name="check" />
                  리뷰 작성 완료
                </p>
              ) : (
                <button className="mt-3 min-h-11 w-full rounded-xl border border-line text-sm font-bold text-ink hover:bg-fill" onClick={() => onReview(item)} type="button">
                  리뷰 쓰기
                </button>
              ))}
          </li>
        );
      })}
    </ul>
  );
}

export function HistoryScreen({ initialTab = "wait" }: { initialTab?: Tab }) {
  const state = useAppState();
  const now = useNow();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [reviewTarget, setReviewTarget] = useState<HistoryItem | null>(null);
  // 계정이 바뀌면 앞사람이 고른 방문은 버린다.
  const nickname = state.user?.nickname;
  const [targetOwner, setTargetOwner] = useState(nickname);
  if (targetOwner !== nickname) {
    setTargetOwner(nickname);
    setReviewTarget(null);
  }

  const serverWaits = useWaits();
  const pastWaits = serverWaits.waits.filter((wait) => wait.status === "done" || wait.status === "canceled");
  const pastReserves = pastReservations(state, now);
  const { retry, status, stores } = useStores([...pastWaits, ...pastReserves].map((item) => item.storeId));

  const waits: HistoryItem[] = pastWaits.flatMap((wait) => {
    const store = stores.get(wait.storeId);
    if (!store) return [];
    const detail = `${dateTimeLabel(wait.endedAt ?? wait.createdAt)} · ${partyLabel(wait.adults, wait.children)}`;
    return [{ id: wait.id, store, detail, visited: wait.status === "done" }];
  });
  const reservations: HistoryItem[] = pastReserves.flatMap((reservation) => {
    const store = stores.get(reservation.storeId);
    if (!store) return [];
    const detail = `${dateLabel(reservation.date, now)} ${reservation.time} · ${reservation.people}명`;
    return [{ id: reservation.id, store, detail, visited: reservation.status === "booked" }];
  });

  return (
    <main className="pb-10">
      <PageHeader backHref="/etc" title="지난 내역" />
      <LoginRequired description="지난 웨이팅과 예약은 로그인한 뒤에 볼 수 있어요.">
        <div className="px-5">
          <SegmentedControl
            items={[
              { label: "웨이팅", value: "wait" },
              { label: "예약", value: "reserve" },
            ]}
            label="내역 종류"
            onChange={setTab}
            panelId={PANEL_ID}
            value={tab}
          />
        </div>
        <div aria-labelledby={`${PANEL_ID}-tab-wait`} className="px-5" hidden={tab !== "wait"} id={`${PANEL_ID}-wait`} role="tabpanel">
          {serverWaits.status !== "ready" ? (
            <StoresNotice retry={serverWaits.retry} status={serverWaits.status} subject="웨이팅 정보" />
          ) : status === "ready" ? (
            <HistoryList emptyTitle="지난 웨이팅이 없어요" items={waits} onReview={setReviewTarget} />
          ) : (
            <StoresNotice retry={retry} status={status} />
          )}
        </div>
        <div aria-labelledby={`${PANEL_ID}-tab-reserve`} className="px-5" hidden={tab !== "reserve"} id={`${PANEL_ID}-reserve`} role="tabpanel">
          {status === "ready" ? (
            <HistoryList emptyTitle="지난 예약이 없어요" items={reservations} onReview={setReviewTarget} />
          ) : (
            <StoresNotice retry={retry} status={status} />
          )}
        </div>
        {reviewTarget && <ReviewSheet key={reviewTarget.id} onClose={() => setReviewTarget(null)} store={reviewTarget.store} visitId={reviewTarget.id} />}
      </LoginRequired>
    </main>
  );
}
