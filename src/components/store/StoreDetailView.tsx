"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { loginHref } from "@/components/account/LoginRequired";
import { LikeButton } from "@/components/discovery/LikeButton";
import { BackButton } from "@/components/layout/PageHeader";
import { AppButton, buttonBase, buttonVariants } from "@/components/ui/AppButton";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { storeRating, waitMinutes, type Store } from "@/features/store/store";
import { useStores } from "@/features/store/useStores";
import { useAppState } from "@/features/user/useAppState";
import { useWaits } from "@/features/waiting/useWaits";
import KakaoMap from "./KakaoMap";
import { ReserveSheet } from "./ReserveSheet";
import { WaitSheet } from "./WaitSheet";

function Gallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);

  return (
    <div className="relative">
      <div
        aria-label={`${name} 사진`}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
        onScroll={(event) => setIndex(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
        role="group"
        tabIndex={0}
      >
        {images.map((image, imageIndex) => (
          <div className="relative aspect-[4/3] w-full shrink-0 snap-center bg-fill" key={image}>
            <Photo
              alt={`${name} 사진 ${imageIndex + 1}`}
              className="object-cover"
              fill
              priority={imageIndex === 0}
              sizes="(max-width: 480px) 100vw, 480px"
              src={image}
            />
          </div>
        ))}
      </div>
      <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-bold tabular-nums text-white">
        {index + 1} / {images.length}
      </span>
    </div>
  );
}

export function Stars({ value }: { value: number }) {
  return (
    <span aria-label={`별점 ${value}점`} className="inline-flex" role="img">
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon className={`size-4 ${star <= value ? "text-brand" : "text-muted"}`} filled={star <= value} key={star} name="star" />
      ))}
    </span>
  );
}

function unavailableReason(store: Store) {
  if (!store.waitingOpen && !store.reservationOpen) return "오늘은 웨이팅과 예약 접수가 모두 마감됐어요.";
  if (!store.waitingOpen) return "이 매장은 예약으로만 방문할 수 있어요.";
  if (!store.reservationOpen) return "이 매장은 예약을 받지 않아요.";
  return null;
}

export default function StoreDetailView({ store }: { store: Store }) {
  const router = useRouter();
  const state = useAppState();
  const [sheet, setSheet] = useState<"wait" | "reserve" | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "success" | "failure">("idle");

  const myReviews = state.reviews.filter((review) => review.storeId === store.id);
  const { count, rating } = storeRating(store, myReviews.map((review) => review.rating));
  const waitingHere = useWaits().active?.storeId === store.id;
  const likedCount = store.liked + (state.likedIds.includes(store.id) ? 1 : 0);
  const reason = unavailableReason(store);
  // 뒤로 가기는 예전에 그린 서버 화면을 되살리므로, 대기 팀 수는 다시 받은 값으로 보여 준다.
  const live = useStores([store.id]).stores.get(store.id) ?? store;

  function openSheet(kind: "wait" | "reserve") {
    if (state.user) setSheet(kind);
    else router.push(loginHref(`/store/${store.id}`));
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(store.address);
      setCopyStatus("success");
    } catch {
      setCopyStatus("failure");
    }
  }

  return (
    <main className="pb-36">
      <div className="relative">
        <Gallery images={store.images} name={store.name} />
        <BackButton className="absolute left-3 top-3 bg-white/90 shadow-sm backdrop-blur hover:bg-white" fallbackHref="/" />
      </div>

      <header className="px-5 pt-5">
        <p className="text-sm font-bold text-muted">
          {store.category} · {store.areaDong}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">{store.name}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1 font-bold text-ink">
            <Icon className="size-4 text-brand" filled name="star" />
            <span className="sr-only">평점</span>
            {rating.toFixed(1)}
          </span>
          <a className="underline" href="#reviews">
            리뷰 {count.toLocaleString()}개
          </a>
          <span>찜 {likedCount.toLocaleString()}</span>
        </p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {store.keywords.map((keyword) => (
            <li className="rounded-full bg-fill px-2.5 py-1 text-xs font-bold text-body" key={keyword}>
              #{keyword}
            </li>
          ))}
        </ul>
      </header>

      <section aria-label="현재 웨이팅" className="mx-5 mt-5 flex items-center gap-4 rounded-2xl bg-fill p-4">
        <span className={`grid size-12 shrink-0 place-items-center rounded-full ${store.waitingOpen ? "bg-brand text-ink" : "bg-line text-muted"}`}>
          <Icon className="size-6" name="users" />
        </span>
        {store.waitingOpen ? (
          <div>
            <p className="text-lg font-bold text-ink">
              {live.waitingTeams === 0 ? "지금 바로 입장할 수 있어요" : `현재 ${live.waitingTeams}팀 대기 중`}
            </p>
            <p className="text-sm text-muted">
              {live.waitingTeams === 0 ? "기다리는 팀이 없어요." : `예상 대기 약 ${waitMinutes(live.waitingTeams, live)}분`}
            </p>
          </div>
        ) : (
          <div>
            <p className="text-lg font-bold text-ink">웨이팅을 받지 않아요</p>
            <p className="text-sm text-muted">{store.reservationOpen ? "예약으로 방문해 주세요." : "오늘 접수가 마감됐어요."}</p>
          </div>
        )}
      </section>

      <section className="mt-9 px-5">
        <h2 className="text-xl font-extrabold tracking-tight text-ink">메뉴</h2>
        <ul className="mt-2 divide-y divide-line">
          {store.menus.map((menu) => (
            <li className="flex items-start justify-between gap-4 py-3.5" key={menu.name}>
              <div className="min-w-0">
                <h3 className="font-bold text-ink">
                  {menu.name}
                  {menu.signature && <span className="ml-1.5 rounded bg-brand-soft px-1.5 py-0.5 align-middle text-xs font-bold text-ink">대표</span>}
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted">{menu.detail}</p>
              </div>
              <p className="shrink-0 font-bold tabular-nums text-ink">{menu.price.toLocaleString()}원</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-9 px-5">
        <h2 className="text-xl font-extrabold tracking-tight text-ink">매장 정보</h2>
        <dl className="mt-3 space-y-3 text-[15px]">
          <div className="flex gap-3">
            <dt className="flex w-20 shrink-0 items-center gap-1.5 text-muted">
              <Icon className="size-4" name="clock" />
              영업시간
            </dt>
            <dd className="text-ink">
              {store.openTime} ~ {store.closeTime}
            </dd>
          </div>
          <div className="flex gap-3">
            <dt className="flex w-20 shrink-0 items-center gap-1.5 text-muted">
              <Icon className="size-4" name="calendar" />
              휴무
            </dt>
            <dd className="text-ink">{store.closeDay}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="flex w-20 shrink-0 items-center gap-1.5 text-muted">
              <Icon className="size-4" name="pin" />
              주소
            </dt>
            <dd className="text-ink">{store.address}</dd>
          </div>
        </dl>
        <KakaoMap lat={store.lat} lng={store.lng} />
        <div className="mt-3 flex gap-2">
          <AppButton className="flex-1" onClick={copyAddress} variant="secondary">
            <Icon className="size-4" name="copy" />
            주소 복사
          </AppButton>
          <a
            className={`${buttonBase} ${buttonVariants.secondary} flex-1`}
            href={`https://map.kakao.com/link/map/${encodeURIComponent(store.name)},${store.lat},${store.lng}`}
            rel="noreferrer"
            target="_blank"
          >
            <Icon className="size-4" name="external" />
            카카오맵에서 보기
          </a>
        </div>
        <p aria-live="polite" className="mt-2 min-h-5 text-sm font-medium text-body" role="status">
          {copyStatus === "success" && "주소를 복사했어요."}
          {copyStatus === "failure" && "복사하지 못했어요. 주소를 길게 눌러 직접 복사해 주세요."}
        </p>
      </section>

      <section className="mt-7 scroll-mt-4 px-5" id="reviews">
        <h2 className="text-xl font-extrabold tracking-tight text-ink">
          리뷰 <span className="text-muted">{count.toLocaleString()}</span>
        </h2>
        <ul className="mt-2 divide-y divide-line">
          {myReviews.map((review) => (
            <li className="py-4" key={review.id}>
              <div className="flex items-center gap-2">
                <Stars value={review.rating} />
                <span className="rounded bg-ink px-1.5 py-0.5 text-xs font-bold text-white">내 리뷰</span>
              </div>
              <p className="mt-2 text-[15px] leading-6 text-body">{review.content}</p>
              <p className="mt-2 text-xs text-muted">{state.user?.nickname ?? "나"}</p>
            </li>
          ))}
          {store.reviews.map((review) => (
            <li className="py-4" key={`${review.nickname}-${review.date}`}>
              <Stars value={review.rating} />
              <p className="mt-2 text-[15px] leading-6 text-body">{review.content}</p>
              <p className="mt-2 text-xs text-muted">
                {review.nickname} · {review.date.replaceAll("-", ".")}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[480px] border-t border-line bg-surface/95 px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        {reason && <p className="mb-2 text-center text-sm text-muted">{reason}</p>}
        <div className="flex items-center gap-2">
          <LikeButton className="size-12 rounded-xl bg-fill" storeId={store.id} storeName={store.name} />
          {waitingHere ? (
            <Link className={`${buttonBase} ${buttonVariants.primary} flex-1`} href="/my-wait">
              내 순서 보기
            </Link>
          ) : (
            <AppButton className="flex-1" disabled={!store.waitingOpen} onClick={() => openSheet("wait")}>
              {store.waitingOpen ? "웨이팅 등록" : "웨이팅 마감"}
            </AppButton>
          )}
          <AppButton className="flex-1" disabled={!store.reservationOpen} onClick={() => openSheet("reserve")} variant="dark">
            {store.reservationOpen ? "예약하기" : "예약 불가"}
          </AppButton>
        </div>
      </div>

      {sheet === "wait" && <WaitSheet onClose={() => setSheet(null)} open store={live} />}
      {sheet === "reserve" && <ReserveSheet onClose={() => setSheet(null)} store={store} />}
    </main>
  );
}
