"use client";

import Image from "next/image";
import { useState } from "react";
import type { StoreDetail } from "@/features/store/store";
import { AppButton } from "@/components/ui/AppButton";
import { AppDialog } from "@/components/ui/AppDialog";
import { PageHeader } from "@/components/layout/PageHeader";
import KakaoMap from "./KakaoMap";

type ModalType = "photo" | "wait" | "reserve" | null;

export default function StoreDetailView({ store }: { store: StoreDetail }) {
  const [modal, setModal] = useState<ModalType>(null);
  const [selectedImage, setSelectedImage] = useState(store.images[0]);
  const [adultCount, setAdultCount] = useState(0);
  const [childCount, setChildCount] = useState(0);
  const [reservationTime, setReservationTime] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "success" | "failure">("idle");

  async function copyAddress() {
    try {
      if (!navigator.clipboard) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(store.areaDetail);
      setCopyStatus("success");
    } catch {
      setCopyStatus("failure");
    }
  }

  return (
    <main className="mx-auto w-full max-w-xl px-5 pb-28 pt-6">
      <PageHeader backHref="/" title="매장 상세" />
      <header className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[var(--text-strong)]">{store.name}</h2>
            <button className="mt-2 min-h-11 text-left text-sm text-[var(--text-muted)] underline" onClick={copyAddress} type="button">
              {store.areaDetail} ({store.areaDong})
            </button>
            {copyStatus !== "idle" && <p aria-live="polite" className="mt-1 text-sm font-bold text-[var(--primary)]" role="status">{copyStatus === "success" ? "주소를 복사했습니다." : "주소를 복사하지 못했습니다. 직접 선택해 복사해주세요."}</p>}
          </div>
          <span className="shrink-0 text-sm font-bold text-[var(--primary)]">♥ {store.liked}</span>
        </div>
        <p className="mt-3 text-sm font-bold text-[var(--text-default)]">★ {store.review} ({store.reviewNum}개 리뷰)</p>
      </header>

      <section className="mt-8">
        <h2 className="text-xl font-extrabold text-[var(--text-strong)]">매장 정보</h2>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 text-sm">
          <dt className="text-[var(--text-muted)]">운영시간</dt>
          <dd>{store.openTime} ~ {store.closeTime}</dd>
          <dt className="text-[var(--text-muted)]">휴무일</dt>
          <dd>{store.closeDay}</dd>
        </dl>
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
          {store.images.map((image) => (
            <button className="relative h-36 w-36 shrink-0 overflow-hidden rounded-2xl" key={image} onClick={() => {
              setSelectedImage(image);
              setModal("photo");
            }} type="button">
              <Image alt={`${store.name} 매장 사진`} className="object-cover" fill sizes="144px" src={image} unoptimized />
            </button>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-extrabold text-[var(--text-strong)]">위치</h2>
        <div className="mt-3"><KakaoMap /></div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-extrabold text-[var(--text-strong)]">대표 메뉴</h2>
        <div className="mt-3 space-y-4">
          {store.menus.map((menu) => (
            <article className="flex gap-3" key={menu.id}>
              <Image alt={menu.name} className="h-24 w-24 rounded-xl object-cover" height={96} src={menu.imageUrl} unoptimized width={96} />
              <div><h3 className="font-semibold">{menu.name}</h3><p className="mt-1 text-sm">{menu.price.toLocaleString()}원</p><p className="mt-2 text-sm text-stone-600">{menu.detail}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-extrabold text-[var(--text-strong)]">리뷰</h2>
        <div className="mt-3 space-y-4">
          {store.reviews.map((review) => (
            <article className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4" key={review.id}>
              <p className="font-semibold">★ {review.review}</p><p className="mt-1 text-xs text-stone-500">{review.nickname} | {review.timestamp}</p><p className="mt-2 text-sm text-stone-700">{review.reviewContent}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-[calc(72px+env(safe-area-inset-bottom))] z-10 mx-auto flex w-full max-w-xl gap-2 border-t border-[var(--line)] bg-[var(--surface)] p-3 shadow-[0_-4px_18px_rgba(36,21,14,0.08)]">
        <AppButton className="flex-1" disabled={!store.waitingFlag} onClick={() => setModal("wait")} variant="secondary">
          {store.waitingFlag ? "웨이팅 가능" : "웨이팅 불가"}
        </AppButton>
        <AppButton className="flex-1" disabled={!store.reservationFlag} onClick={() => setModal("reserve")}>
          {store.reservationFlag ? "예약 가능" : "예약 불가"}
        </AppButton>
      </div>
      {(!store.waitingFlag || !store.reservationFlag) && <p className="fixed inset-x-0 bottom-[calc(72px+env(safe-area-inset-bottom)+64px)] z-10 mx-auto w-full max-w-xl bg-[var(--surface)] px-5 pb-1 text-center text-xs text-[var(--text-muted)]" role="status">{!store.waitingFlag && !store.reservationFlag ? "현재 웨이팅과 예약을 이용할 수 없습니다." : !store.waitingFlag ? "현재 웨이팅을 이용할 수 없습니다." : "현재 예약을 이용할 수 없습니다."}</p>}

      <AppDialog onClose={() => setModal(null)} open={modal === "photo"} title="매장 사진 확대"><Image alt={`${store.name} 확대 사진`} className="mt-5 h-auto w-full rounded-2xl" height={640} src={selectedImage} unoptimized width={640} /></AppDialog>
      <AppDialog onClose={() => setModal(null)} open={modal === "wait"} title="웨이팅 신청"><p className="mt-3 text-sm text-[var(--text-muted)]">대기 예상 시간은 25분입니다.</p><Counter label="성인" value={adultCount} onChange={setAdultCount} /><Counter label="아동" value={childCount} onChange={setChildCount} /><AppButton className="mt-5" disabled={adultCount === 0} fullWidth>웨이팅 신청하기</AppButton></AppDialog>
      <AppDialog onClose={() => setModal(null)} open={modal === "reserve"} title="예약 신청"><p className="mt-3 text-sm text-[var(--text-muted)]">예약 시간을 선택해주세요.</p><div className="mt-4 grid grid-cols-3 gap-2">{["10:00", "11:30", "13:00", "14:30", "17:00", "18:30", "19:00"].map((time) => <button aria-pressed={reservationTime === time} className={reservationTime === time ? "min-h-11 rounded-xl bg-[var(--primary)] text-white" : "min-h-11 rounded-xl bg-[var(--surface-warm)] text-[var(--primary)]"} key={time} onClick={() => setReservationTime(time)} type="button">{time}</button>)}</div><AppButton className="mt-5" disabled={!reservationTime} fullWidth>예약 신청하기</AppButton></AppDialog>
    </main>
  );
}

function Counter({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <div className="mt-4 flex min-h-11 items-center justify-between"><span className="font-bold text-[var(--text-strong)]">{label}</span><div className="flex items-center gap-3"><button aria-label={`${label} 감소`} className="grid size-11 place-items-center rounded-full bg-[var(--surface-warm)] text-lg" onClick={() => onChange(Math.max(0, value - 1))} type="button">−</button><span className="w-5 text-center font-bold">{value}</span><button aria-label={`${label} 증가`} className="grid size-11 place-items-center rounded-full bg-[var(--surface-warm)] text-lg" onClick={() => onChange(value + 1)} type="button">＋</button></div></div>;
}
