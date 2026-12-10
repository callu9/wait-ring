"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Store } from "@/features/store/store";
import { AppButton } from "@/components/ui/AppButton";
import { AppDialog } from "@/components/ui/AppDialog";
import { Stepper } from "@/components/ui/Stepper";
import { cx } from "@/components/ui/classNames";
import { dateLabel } from "@/features/user/format";
import { MAX_RESERVATION_PEOPLE, reservationDates, reservationTimestamp, reserve, reserveBlockReason } from "@/features/user/state";
import { update, useAppState } from "@/features/user/useAppState";

const choiceClass = (selected: boolean) =>
  cx(
    "min-h-11 rounded-xl px-3 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:text-muted disabled:line-through disabled:opacity-50",
    selected ? "bg-ink text-white" : "bg-fill text-body hover:bg-line",
  );

/** 열 때마다 새로 마운트해서, 날짜와 시간 목록이 연 시각을 기준으로 만들어지게 한다. */
export function ReserveSheet({ onClose, store }: { store: Store; onClose: () => void }) {
  const router = useRouter();
  const state = useAppState();
  // 날짜·시간 목록의 기준 시각. 제출이 거절되면 그 시각으로 새로 잡는다.
  const [now, setNow] = useState(() => Date.now());
  const dates = reservationDates(now);
  const [date, setDate] = useState(dates[0]);
  const [time, setTime] = useState<string | null>(null);
  const [people, setPeople] = useState(2);
  const blocked = !state.user
    ? "로그아웃됐어요. 다시 로그인한 뒤 예약해 주세요."
    : time
      ? reserveBlockReason(state, store, date, time, now)
      : null;

  function submit() {
    if (!time) return;
    // 시트를 열어 둔 사이에 시간이 지났을 수 있어서, 누른 시각으로 다시 확인한다.
    const submittedAt = Date.now();
    if (!state.user || reserveBlockReason(state, store, date, time, submittedAt)) {
      // 기준 시각을 새로 잡으면 지난 시간이 비활성화되고 사유가 화면에 나온다.
      setNow(submittedAt);
      return;
    }
    update((current) => reserve(current, store, date, time, people, submittedAt));
    router.push("/my-wait/reserve");
  }

  return (
    <AppDialog onClose={onClose} open title="예약하기">
      <p className="mt-1 text-sm text-muted">{store.name}</p>

      <fieldset className="mt-5">
        <legend className="text-sm font-bold text-ink">날짜</legend>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto">
          {dates.map((item) => (
            <button
              aria-pressed={date === item}
              className={cx(choiceClass(date === item), "shrink-0 whitespace-nowrap")}
              key={item}
              onClick={() => {
                setDate(item);
                setTime(null);
              }}
              type="button"
            >
              {dateLabel(item, now)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className="text-sm font-bold text-ink">시간</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {store.reservationTimes.map((item) => (
            <button
              aria-pressed={time === item}
              className={choiceClass(time === item)}
              disabled={reservationTimestamp(date, item) <= now}
              key={item}
              onClick={() => setTime(item)}
              type="button"
            >
              {item}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-3">
        <Stepper label="인원" max={MAX_RESERVATION_PEOPLE} min={1} onChange={setPeople} value={people} />
      </div>

      <p aria-live="polite" className="mt-2 min-h-5 text-sm font-medium text-danger">
        {blocked}
      </p>
      <AppButton className="mt-3" disabled={!time || Boolean(blocked)} fullWidth onClick={submit}>
        {time ? `${dateLabel(date, now)} ${time} · ${people}명 예약` : "시간을 선택해 주세요"}
      </AppButton>
    </AppDialog>
  );
}
