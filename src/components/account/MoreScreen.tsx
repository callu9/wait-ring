"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { buttonBase, buttonVariants } from "@/components/ui/AppButton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { logout, unreadCount } from "@/features/user/state";
import { update, useAppState, useHydrated } from "@/features/user/useAppState";
import { SESSION_PATH } from "@/features/waiting/api";
import { resetWaitsCache, useWaits } from "@/features/waiting/useWaits";

function Stat({ href, label, value }: { href: string; label: string; value: number | string }) {
  return (
    <Link className="rounded-xl py-3 text-center transition-colors hover:bg-line" href={href}>
      <span className="block text-xl font-extrabold tabular-nums text-ink">{value}</span>
      <span className="mt-0.5 block text-sm text-muted">{label}</span>
    </Link>
  );
}

function MenuLink({ badge, href, label }: { href: string; label: string; badge?: number }) {
  return (
    <Link className="flex min-h-14 items-center justify-between gap-3 px-5 font-bold text-ink transition-colors hover:bg-fill" href={href}>
      <span>{label}</span>
      <span className="flex items-center gap-2">
        {badge ? (
          <span className="rounded-full bg-brand-ink px-2 py-0.5 text-xs font-bold tabular-nums text-white">
            {badge}
            <span className="sr-only">개 안 읽음</span>
          </span>
        ) : null}
        <Icon className="size-4 text-muted" name="chevron" />
      </span>
    </Link>
  );
}

export function MoreScreen() {
  const state = useAppState();
  const hydrated = useHydrated();
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const { user } = state;
  const { status, waits } = useWaits();

  // 서버에 닿지 못해도 이 브라우저에서는 로그아웃한다.
  async function signOut() {
    await fetch(SESSION_PATH, { method: "DELETE" }).catch(() => {});
    update(logout);
    resetWaitsCache();
  }

  return (
    <main className="pb-10">
      <PageHeader title="마이" />
      {hydrated && (
        <>
          {user ? (
            <section className="mx-5 mt-2 rounded-2xl bg-fill p-5">
              <p className="text-xl font-extrabold tracking-tight text-ink">{user.nickname}님</p>
              <div className="mt-3 grid grid-cols-4 gap-1">
                <Stat href="/etc/my-wait" label="웨이팅" value={status === "ready" ? waits.length : "–"} />
                <Stat href="/etc/my-wait/reserve" label="예약" value={state.reservations.length} />
                <Stat href="/etc/review" label="리뷰" value={state.reviews.length} />
                <Stat href="/liked" label="찜" value={state.likedIds.length} />
              </div>
            </section>
          ) : (
            <section className="mx-5 mt-2 rounded-2xl bg-fill p-5">
              <p className="text-lg font-bold text-ink">로그인하고 웨이팅을 시작해 보세요</p>
              <p className="mt-1 text-sm text-muted">닉네임만 정하면 돼요.</p>
              <Link className={`${buttonBase} ${buttonVariants.primary} mt-4 w-full`} href="/login?next=%2Fetc">
                로그인
              </Link>
            </section>
          )}

          {user && (
            <nav aria-label="내 활동" className="mt-4 divide-y divide-line border-y border-line">
              <MenuLink href="/etc/my-wait" label="웨이팅·예약 내역" />
              <MenuLink href="/etc/review" label="리뷰 내역" />
              <MenuLink badge={unreadCount(state)} href="/alarm" label="알림" />
            </nav>
          )}

          {user && (
            <div className="mt-6 px-5">
              <button className="min-h-11 text-sm font-bold text-body underline" onClick={() => setConfirmingLogout(true)} type="button">
                로그아웃
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        cancelLabel="취소"
        confirmLabel="로그아웃"
        description="예약, 리뷰, 찜, 알림은 이 브라우저에 닉네임별로 남고, 웨이팅은 데모 서버에 남아요. 같은 닉네임으로 다시 시작하면 이어서 볼 수 있어요."
        onClose={() => setConfirmingLogout(false)}
        onConfirm={signOut}
        open={confirmingLogout}
        title="로그아웃할까요?"
      />
    </main>
  );
}
