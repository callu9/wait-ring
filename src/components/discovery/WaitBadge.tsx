import type { Store } from "@/data/stores";
import { waitStatus } from "@/features/store/store";

const tones = {
  open: "text-brand-ink",
  now: "text-ok",
  closed: "text-muted",
};

/** 색과 문구를 함께 써서 대기 상태를 알린다. 폭이 좁은 카드에서는 compact 로 예약 표시를 뺀다. */
export function WaitBadge({ compact = false, store }: { store: Store; compact?: boolean }) {
  const status = waitStatus(store);

  return (
    <p className={`flex items-center gap-1.5 text-sm font-bold ${tones[status.tone]}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {status.label}
      {!compact && store.waitingOpen && store.reservationOpen && <span className="font-medium text-muted">· 예약 가능</span>}
    </p>
  );
}
