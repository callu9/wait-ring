"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoginRequired } from "@/components/account/LoginRequired";
import { PageHeader } from "@/components/layout/PageHeader";
import { AppButton, buttonBase, buttonVariants } from "@/components/ui/AppButton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { Ring } from "@/components/ui/Ring";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { StoresNotice } from "@/components/store/StoresNotice";
import { waitMinutes } from "@/features/store/store";
import { useStores } from "@/features/store/useStores";
import { dateLabel, dateTimeLabel, partyLabel } from "@/features/user/format";
import {
  cancelReservation,
  reservationTimestamp,
  upcomingReservations,
  type Reservation,
} from "@/features/user/state";
import { update, useAppState } from "@/features/user/useAppState";
import { useWaits, type MutationResult } from "@/features/waiting/useWaits";

type Tab = "wait" | "reserve";
const PANEL_ID = "my-wait-panel";

const findStoresLink = (
  <Link className={`${buttonBase} ${buttonVariants.primary}`} href="/search">
    맛집 찾기
  </Link>
);

function HistoryLink({ href, label }: { href: string; label: string }) {
  return (
    <Link className="mt-4 flex min-h-12 items-center justify-between rounded-xl bg-fill px-4 text-sm font-bold text-body" href={href}>
      {label}
      <Icon className="size-4 text-muted" name="chevron" />
    </Link>
  );
}

function WaitPanel() {
  const router = useRouter();
  const waits = useWaits();
  const wait = waits.active;
  const { retry, status, stores } = useStores(wait ? [wait.storeId] : []);
  const store = wait && stores.get(wait.storeId);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState<"cancel" | "enter" | "advance" | null>(null);
  const [failed, setFailed] = useState(false);

  // 404·409 는 화면이 뒤처졌다는 뜻이라 다시 받은 상태만 보여 주고, 닿지 못했을 때만 알린다.
  async function run(action: "cancel" | "enter" | "advance", request: () => Promise<MutationResult>) {
    setPending(action);
    setFailed(false);
    const result = await request();
    setPending(null);
    setFailed(result === "failed");
    return result;
  }

  const failureNotice = failed && (
    <p className="mt-3 rounded-xl bg-fill p-3 text-sm font-medium text-danger" role="alert">
      요청을 처리하지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.
    </p>
  );

  if (waits.status !== "ready") return <StoresNotice retry={waits.retry} status={waits.status} subject="웨이팅 정보" />;
  if (status !== "ready") return <StoresNotice retry={retry} status={status} />;
  if (!wait) {
    return (
      <>
        <EmptyState action={findStoresLink} description="매장에서 웨이팅을 등록하면 여기에서 내 순서를 볼 수 있어요." title="진행 중인 웨이팅이 없어요" />
        <HistoryLink href="/etc/my-wait" label="지난 웨이팅 내역" />
      </>
    );
  }

  const cancelDialog = (
    <ConfirmDialog
      cancelLabel="계속 기다리기"
      confirmLabel="웨이팅 취소"
      description="취소하면 대기번호가 사라지고, 다시 등록하면 맨 뒤에서 기다려야 해요."
      onClose={() => setConfirming(false)}
      onConfirm={() => run("cancel", () => waits.cancel(wait.id))}
      open={confirming}
      title="웨이팅을 취소할까요?"
    />
  );

  // 매장이 목록에서 빠졌어도 웨이팅은 한 곳에만 걸 수 있으므로, 취소할 길은 남겨 둔다.
  if (!store) {
    return (
      <>
        <EmptyState
          action={
            <AppButton disabled={pending !== null} onClick={() => setConfirming(true)} variant="secondary">
              웨이팅 취소
            </AppButton>
          }
          description="매장 정보가 없어 순서를 보여 줄 수 없어요. 취소하면 다른 매장에 웨이팅할 수 있어요."
          title={`${wait.storeName ?? "매장"} 정보를 찾을 수 없어요`}
        />
        {failureNotice}
        <HistoryLink href="/etc/my-wait" label="지난 웨이팅 내역" />
        {cancelDialog}
      </>
    );
  }

  const called = wait.status === "called";
  const minutes = waitMinutes(wait.ahead, store);
  const progress = wait.initialAhead === 0 ? 1 : (wait.initialAhead - wait.ahead) / wait.initialAhead;
  const statusText = called ? "입장 차례예요. 매장으로 와 주세요." : `내 앞 ${wait.ahead}팀, 약 ${minutes}분 남았어요.`;

  return (
    <>
      <article className="animate-fade rounded-3xl bg-ink p-6 text-white">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-bold text-brand">{called ? "입장 차례" : "웨이팅 중"}</p>
            <h2 className="mt-1 truncate text-xl font-bold">
              <Link className="underline-offset-4 hover:underline" href={`/store/${store.id}`}>
                {store.name}
              </Link>
            </h2>
          </div>
          <p className="shrink-0 text-right">
            <span className="block text-sm text-white/70">대기번호</span>
            <strong className="text-2xl font-extrabold tabular-nums">{wait.number}</strong>
          </p>
        </div>

        <div className="my-7 flex justify-center">
          <Ring label={statusText} progress={progress}>
            {called ? (
              <>
                <p className="text-3xl font-extrabold">입장</p>
                <p className="mt-1 text-sm text-white/70">매장으로 와 주세요</p>
              </>
            ) : (
              <>
                <p className="text-sm text-white/70">내 앞</p>
                <p className="text-5xl font-extrabold tabular-nums">
                  {wait.ahead}
                  <span className="ml-0.5 text-xl">팀</span>
                </p>
                <p className="mt-1 text-sm text-white/70">약 {minutes}분</p>
              </>
            )}
          </Ring>
        </div>
        <p aria-live="polite" className="sr-only" role="status">
          {statusText}
        </p>

        <dl className="grid grid-cols-2 gap-3 border-t border-white/15 pt-4 text-sm">
          <div>
            <dt className="text-white/70">인원</dt>
            <dd className="mt-0.5 font-bold">{partyLabel(wait.adults, wait.children)}</dd>
          </div>
          <div>
            <dt className="text-white/70">등록 시각</dt>
            <dd className="mt-0.5 font-bold">{dateTimeLabel(wait.createdAt)}</dd>
          </div>
        </dl>

        <div className="mt-6 flex gap-2">
          <button className={`${buttonBase} flex-1 bg-white/10 text-white hover:bg-white/20`} disabled={pending !== null} onClick={() => setConfirming(true)} type="button">
            웨이팅 취소
          </button>
          {called && (
            <button
              className={`${buttonBase} flex-1 bg-brand text-ink hover:bg-[#ff7038]`}
              disabled={pending !== null}
              onClick={async () => {
                if ((await run("enter", () => waits.enter(wait.id))) === "ok") router.push("/etc/my-wait");
              }}
              type="button"
            >
              입장 완료
            </button>
          )}
        </div>
      </article>

      {!called && (
        <section className="mt-4 rounded-2xl border border-dashed border-muted/50 p-4">
          <h3 className="text-xs font-bold text-muted">데모 전용</h3>
          <p className="mt-1 text-sm leading-6 text-body">매장 쪽 화면이 없어서, 앞 팀이 입장한 상황을 직접 만들어 볼 수 있어요.</p>
          <AppButton className="mt-3" disabled={pending !== null} fullWidth onClick={() => run("advance", () => waits.advance(wait.storeId))} variant="secondary">
            앞 팀 입장시키기
          </AppButton>
        </section>
      )}

      {failureNotice}
      <HistoryLink href="/etc/my-wait" label="지난 웨이팅 내역" />
      {cancelDialog}
    </>
  );
}

function ReservePanel() {
  // 목록의 기준 시각. 화면을 열어 둔 사이 방문 시각이 지난 예약은 취소할 수 없으므로, 취소를 누른 시각으로 새로 잡아 목록에서 내린다.
  const [now, setNow] = useState(() => Date.now());
  const reservations = upcomingReservations(useAppState(), now);
  const { retry, status, stores } = useStores(reservations.map((reservation) => reservation.storeId));
  const [target, setTarget] = useState<Reservation | null>(null);
  const [notice, setNotice] = useState("");

  function cancel(reservation: Reservation) {
    const canceledAt = Date.now();
    const passed = reservationTimestamp(reservation.date, reservation.time) <= canceledAt;
    setNow(canceledAt);
    setNotice(passed ? "예약 시간이 지나서 취소할 수 없어요. 지난 예약 내역에서 볼 수 있어요." : "");
    update((state) => cancelReservation(state, reservation.id, canceledAt));
  }

  return (
    <>
      <p className={notice ? "mb-3 rounded-xl bg-fill p-3 text-sm text-body" : "sr-only"} role="status">
        {notice}
      </p>
      {reservations.length === 0 ? (
        <EmptyState action={findStoresLink} description="예약을 받는 매장에서 날짜와 시간을 골라 예약해 보세요." icon="calendar" title="다가오는 예약이 없어요" />
      ) : status !== "ready" ? (
        <StoresNotice retry={retry} status={status} />
      ) : (
        <ul className="animate-fade space-y-3">
          {reservations.map((reservation) => {
            const store = stores.get(reservation.storeId);
            return (
              <li className="rounded-2xl border border-line p-4" key={reservation.id}>
                {store ? (
                  <Link className="flex items-center gap-3.5 rounded-xl" href={`/store/${store.id}`}>
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-fill">
                      <Photo alt="" className="object-cover" fill sizes="56px" src={store.images[0]} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-bold text-ink">{store.name}</span>
                      <span className="mt-0.5 block text-sm text-muted">{store.address}</span>
                    </span>
                  </Link>
                ) : (
                  // 매장이 목록에서 빠져도 예약은 보이고 취소할 수 있어야 한다.
                  <p className="min-w-0">
                    <span className="block truncate font-bold text-ink">{reservation.storeName ?? "매장"}</span>
                    <span className="mt-0.5 block text-sm text-muted">매장 정보를 찾을 수 없어요</span>
                  </p>
                )}
                <p className="mt-4 text-lg font-extrabold tabular-nums text-ink">
                  {dateLabel(reservation.date, now)} {reservation.time}
                  <span className="ml-2 text-sm font-bold text-muted">{reservation.people}명</span>
                </p>
                <AppButton className="mt-3" fullWidth onClick={() => setTarget(reservation)} variant="secondary">
                  예약 취소
                </AppButton>
              </li>
            );
          })}
        </ul>
      )}

      <HistoryLink href="/etc/my-wait/reserve" label="지난 예약 내역" />

      <ConfirmDialog
        cancelLabel="예약 유지"
        confirmLabel="예약 취소"
        description="취소한 예약은 되돌릴 수 없어요. 다시 방문하려면 새로 예약해야 해요."
        onClose={() => setTarget(null)}
        onConfirm={() => target && cancel(target)}
        open={target !== null}
        title="예약을 취소할까요?"
      />
    </>
  );
}

export function MyWaitScreen({ initialTab = "wait" }: { initialTab?: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab);

  return (
    <main className="pb-10">
      <PageHeader title="웨이팅" />
      <LoginRequired description="웨이팅과 예약은 로그인한 뒤에 볼 수 있어요.">
        <div className="mt-1 px-5">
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
        <div aria-labelledby={`${PANEL_ID}-tab-wait`} className="px-5 pt-5" hidden={tab !== "wait"} id={`${PANEL_ID}-wait`} role="tabpanel">
          <WaitPanel />
        </div>
        <div aria-labelledby={`${PANEL_ID}-tab-reserve`} className="px-5 pt-5" hidden={tab !== "reserve"} id={`${PANEL_ID}-reserve`} role="tabpanel">
          <ReservePanel />
        </div>
      </LoginRequired>
    </main>
  );
}
