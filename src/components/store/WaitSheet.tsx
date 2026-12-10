"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Store } from "@/data/stores";
import { AppButton, buttonBase, buttonVariants } from "@/components/ui/AppButton";
import { AppDialog } from "@/components/ui/AppDialog";
import { Stepper } from "@/components/ui/Stepper";
import { waitMinutes } from "@/features/store/store";
import { MAX_PARTY, joinWait, waitBlockReason } from "@/features/user/state";
import { update, useAppState } from "@/features/user/useAppState";

export function WaitSheet({ onClose, open, store }: { store: Store; open: boolean; onClose: () => void }) {
  const router = useRouter();
  const state = useAppState();
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const blocked = waitBlockReason(state, store);

  function submit() {
    update((current) => joinWait(current, store, adults, children, Date.now()));
    router.push("/my-wait");
  }

  return (
    <AppDialog onClose={onClose} open={open} title="웨이팅 등록">
      {blocked ? (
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
          <AppButton className="mt-5" fullWidth onClick={submit}>
            {adults + children}명 웨이팅 등록
          </AppButton>
        </>
      )}
    </AppDialog>
  );
}
