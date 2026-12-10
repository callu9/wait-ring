"use client";

import { usePathname, useRouter } from "next/navigation";
import { loginHref } from "@/components/account/LoginRequired";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/components/ui/classNames";
import { toggleLike } from "@/features/user/state";
import { update, useAppState } from "@/features/user/useAppState";

export function LikeButton({ className, storeId, storeName }: { storeId: number; storeName: string; className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const { likedIds, user } = useAppState();
  const liked = likedIds.includes(storeId);

  return (
    <button
      aria-label={`${storeName} 찜`}
      aria-pressed={liked}
      className={cx("grid size-11 shrink-0 place-items-center rounded-full transition-colors", liked ? "text-brand" : "text-muted", className)}
      onClick={() => (user ? update((state) => toggleLike(state, storeId)) : router.push(loginHref(pathname)))}
      type="button"
    >
      <Icon className="size-6" filled={liked} name="heart" />
    </button>
  );
}
