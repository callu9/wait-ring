"use client";

import Link from "next/link";
import StoreList from "@/components/discovery/StoreList";
import { PageHeader } from "@/components/layout/PageHeader";
import { buttonBase, buttonVariants } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { getStore, type Store } from "@/features/store/store";
import { useAppState } from "@/features/user/useAppState";
import { LoginRequired } from "./LoginRequired";

export function LikedScreen() {
  const { likedIds } = useAppState();
  const likedStores = likedIds.map(getStore).filter((store): store is Store => store !== null);

  return (
    <main className="pb-10">
      <PageHeader title="찜" />
      <LoginRequired description="마음에 드는 매장을 찜해 두고 한곳에서 볼 수 있어요.">
        {likedStores.length > 0 ? (
          <div className="pl-5 pr-2">
            <StoreList stores={likedStores} />
          </div>
        ) : (
          <EmptyState
            action={
              <Link className={`${buttonBase} ${buttonVariants.primary}`} href="/search">
                맛집 찾기
              </Link>
            }
            description="매장의 하트를 누르면 여기에 모여요."
            icon="heart"
            title="찜한 매장이 없어요"
          />
        )}
      </LoginRequired>
    </main>
  );
}
