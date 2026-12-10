"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { loginHref } from "@/components/account/LoginRequired";
import { AppButton, buttonBase, buttonVariants } from "@/components/ui/AppButton";
import { AppDialog } from "@/components/ui/AppDialog";
import { Stepper } from "@/components/ui/Stepper";
import { waitMinutes, type Store } from "@/features/store/store";
import { MAX_PARTY } from "@/features/user/state";
import { useAppState } from "@/features/user/useAppState";
import { useWaits, waitBlockReason, type MutationResult } from "@/features/waiting/useWaits";

export function WaitSheet({ onClose, open, store }: { store: Store; open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { user } = useAppState();
  const { active, join } = useWaits();
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [problem, setProblem] = useState<MutationResult | null>(null);
  // 접수에 성공하면 곧바로 "이미 웨이팅 중"이 되므로, 보내는 동안에는 막힘 문구로 바꾸지 않는다.
  const blocked = submitting
    ? null
    : (waitBlockReason(active, problem === "closed" ? { ...store, waitingOpen: false } : store) ??
      (problem === "already-waiting" ? "이미 웨이팅 중이에요." : null));

  async function submit() {
    setSubmitting(true);
    setProblem(null);
    const result = await join({ storeId: store.id, adults, children });
    if (result === "ok") {
      onClose();
      return router.push("/my-wait");
    }
    // 계정이 바뀌어 버린 응답은 지금 사용자에게 알릴 것이 없다.
    setProblem(result === "stale" ? null : result);
    setSubmitting(false);
  }

  return (
    <AppDialog onClose={onClose} open={open} title="웨이팅 등록">
      {!user ? (
        <>
          <p className="mt-1 text-sm leading-6 text-body" role="alert">
            로그인이 만료됐어요. 다시 로그인한 뒤 등록해 주세요.
          </p>
          <Link className={`${buttonBase} ${buttonVariants.dark} mt-6 w-full`} href={loginHref(`/store/${store.id}`)}>
            로그인
          </Link>
        </>
      ) : blocked ? (
        <>
          <p className="mt-1 text-sm leading-6 text-body">{blocked}</p>
          <Link className={`${buttonBase} ${buttonVariants.dark} mt-6 w-full`} href="/my-wait">
            내 웨이팅 보기
          </Link>
        </>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">{store.name}</p>
          <p className="mt-4 rounded-2xl bg-brand-soft p-4 text-ink">
            {store.waitingTeams === 0 ? (
              <strong>지금 등록하면 바로 입장할 수 있어요.</strong>
            ) : (
              <>
                지금 등록하면 <strong>내 앞 {store.waitingTeams}팀</strong>, 약{" "}
                <strong>{waitMinutes(store.waitingTeams, store)}분</strong> 뒤에 입장해요.
              </>
            )}
          </p>
          <div className="mt-3 divide-y divide-line">
            <Stepper label="성인" max={MAX_PARTY - children} min={1} onChange={setAdults} value={adults} />
            <Stepper hint="만 12세 이하" label="아동" max={MAX_PARTY - adults} min={0} onChange={setChildren} value={children} />
          </div>
          <p className="mt-2 text-sm text-muted">한 번에 최대 {MAX_PARTY}명까지 등록할 수 있어요.</p>
          {problem && !submitting && (
            <p className="mt-3 text-sm font-medium text-danger" role="alert">
              웨이팅을 등록하지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.
            </p>
          )}
          <AppButton className="mt-5" disabled={submitting} fullWidth onClick={submit}>
            {submitting ? "등록하는 중이에요" : `${adults + children}명 웨이팅 등록`}
          </AppButton>
        </>
      )}
    </AppDialog>
  );
}
