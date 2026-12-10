"use client";

import { useState } from "react";
import type { Store } from "@/features/store/store";
import { AppButton } from "@/components/ui/AppButton";
import { AppDialog } from "@/components/ui/AppDialog";
import { Icon } from "@/components/ui/Icon";
import { REVIEW_MAX, REVIEW_MIN, addReview, reviewError } from "@/features/user/state";
import { update } from "@/features/user/useAppState";
import { useWaits } from "@/features/waiting/useWaits";

export function ReviewSheet({ onClose, store, visitId }: { store: Store; visitId: string; onClose: () => void }) {
  const { waits } = useWaits();
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const problem = reviewError(rating, content);
    if (problem) {
      setError(problem);
      return;
    }
    // 시트를 연 뒤에 목록이 바뀔 수 있어 등록할 때 다시 찾는다. 웨이팅이 아니면 addReview 가 예약에서 확인한다.
    const waitStoreId = waits.find((wait) => wait.id === visitId && wait.status === "done")?.storeId;
    update((state) => addReview(state, visitId, rating, content, Date.now(), waitStoreId));
    onClose();
  }

  return (
    <AppDialog onClose={onClose} open title="리뷰 쓰기">
      <p className="mt-1 text-sm text-muted">{store.name}</p>
      <form className="mt-5" noValidate onSubmit={submit}>
        <fieldset>
          <legend className="text-sm font-bold text-ink">별점</legend>
          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <label className="cursor-pointer rounded-full p-1 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-focus" key={star}>
                <input checked={rating === star} className="sr-only" name="rating" onChange={() => setRating(star)} type="radio" value={star} />
                <span className="sr-only">{star}점</span>
                <Icon className={`size-9 ${star <= rating ? "text-brand" : "text-muted"}`} filled={star <= rating} name="star" />
              </label>
            ))}
          </div>
          <p className="mt-1 text-sm text-muted">{rating ? `5점 만점에 ${rating}점` : "별을 눌러 점수를 골라 주세요."}</p>
        </fieldset>

        <label className="mt-5 block text-sm font-bold text-ink" htmlFor="review-content">
          내용
        </label>
        <textarea
          aria-describedby="review-count"
          className="mt-2 min-h-32 w-full resize-none rounded-xl border border-transparent bg-fill p-4 text-base text-ink placeholder:text-muted focus:bg-surface"
          id="review-content"
          maxLength={REVIEW_MAX}
          onChange={(event) => setContent(event.target.value)}
          placeholder={`음식과 분위기는 어땠나요? ${REVIEW_MIN}자 이상 써 주세요.`}
          value={content}
        />
        <p className="mt-1 text-right text-sm tabular-nums text-muted" id="review-count">
          {content.trim().length} / {REVIEW_MAX}자
        </p>
        <p className="min-h-5 text-sm font-medium text-danger" role="alert">
          {error}
        </p>
        <AppButton className="mt-3" fullWidth type="submit">
          리뷰 등록
        </AppButton>
      </form>
    </AppDialog>
  );
}
