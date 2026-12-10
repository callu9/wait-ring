"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { buttonBase, buttonVariants } from "@/components/ui/AppButton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Stars } from "@/components/store/StoreDetailView";
import { StoresNotice } from "@/components/store/StoresNotice";
import { useStores } from "@/features/store/useStores";
import { dateTimeLabel } from "@/features/user/format";
import { deleteReview } from "@/features/user/state";
import { update, useAppState } from "@/features/user/useAppState";
import { LoginRequired } from "./LoginRequired";

export function ReviewHistoryScreen() {
  const { reviews } = useAppState();
  const { retry, status, stores } = useStores(reviews.map((review) => review.storeId));
  const [targetId, setTargetId] = useState<string | null>(null);

  return (
    <main className="pb-10">
      <PageHeader backHref="/etc" title="리뷰 내역" />
      <LoginRequired description="내가 쓴 리뷰는 로그인한 뒤에 볼 수 있어요.">
        {reviews.length === 0 ? (
          <EmptyState
            action={
              <Link className={`${buttonBase} ${buttonVariants.secondary}`} href="/etc/my-wait">
                지난 내역 보기
              </Link>
            }
            description="방문을 마친 내역에서 리뷰를 쓸 수 있어요."
            icon="star"
            title="아직 쓴 리뷰가 없어요"
          />
        ) : status !== "ready" ? (
          <StoresNotice retry={retry} status={status} />
        ) : (
          <ul className="animate-fade divide-y divide-line px-5">
            {reviews.map((review) => (
              <li className="py-4" key={review.id}>
                <div className="flex items-center justify-between gap-3">
                  <Link className="min-w-0 truncate font-bold text-ink underline-offset-4 hover:underline" href={`/store/${review.storeId}`}>
                    {stores.get(review.storeId)?.name ?? "매장"}
                  </Link>
                  <button className="min-h-11 shrink-0 px-1 text-sm text-muted underline" onClick={() => setTargetId(review.id)} type="button">
                    삭제
                  </button>
                </div>
                <Stars value={review.rating} />
                <p className="mt-2 text-[15px] leading-6 text-body">{review.content}</p>
                <p className="mt-2 text-xs text-muted">{dateTimeLabel(review.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </LoginRequired>

      <ConfirmDialog
        confirmLabel="삭제"
        description="삭제한 리뷰는 되돌릴 수 없어요."
        onClose={() => setTargetId(null)}
        onConfirm={() => targetId && update((state) => deleteReview(state, targetId))}
        open={targetId !== null}
        title="리뷰를 삭제할까요?"
      />
    </main>
  );
}
