"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { StoreDetail } from "@/features/store/store";
import KakaoMap from "./KakaoMap";

type ModalType = "photo" | "wait" | "reserve" | null;

export default function StoreDetailView({ store }: { store: StoreDetail }) {
  const [modal, setModal] = useState<ModalType>(null);
  const [selectedImage, setSelectedImage] = useState(store.images[0]);
  const [adultCount, setAdultCount] = useState(0);
  const [childCount, setChildCount] = useState(0);
  const [reservationTime, setReservationTime] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function copyAddress() {
    await navigator.clipboard?.writeText(store.areaDetail);
    setCopied(true);
  }

  return (
    <main className="mx-auto w-full max-w-xl px-5 pb-24 pt-6">
      <Link className="text-sm text-orange-600" href="/">← 홈으로</Link>
      <header className="mt-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{store.name}</h1>
            <button className="mt-2 text-left text-sm text-stone-600 underline" onClick={copyAddress} type="button">
              {store.areaDetail} ({store.areaDong})
            </button>
            {copied && <p className="mt-1 text-sm text-orange-600">주소를 복사했습니다.</p>}
          </div>
          <span className="shrink-0 text-sm text-orange-600">♥ {store.liked}</span>
        </div>
        <p className="mt-3 text-sm text-stone-700">★ {store.review} ({store.reviewNum})</p>
      </header>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">매장 정보</h2>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-sm">
          <dt className="text-stone-500">운영시간</dt>
          <dd>{store.openTime} ~ {store.closeTime}</dd>
          <dt className="text-stone-500">휴무일</dt>
          <dd>{store.closeDay}</dd>
        </dl>
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
          {store.images.map((image) => (
            <button className="relative h-36 w-36 shrink-0 overflow-hidden rounded-xl" key={image} onClick={() => {
              setSelectedImage(image);
              setModal("photo");
            }} type="button">
              <Image alt={`${store.name} 매장 사진`} className="object-cover" fill sizes="144px" src={image} unoptimized />
            </button>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">위치</h2>
        <div className="mt-3"><KakaoMap /></div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">대표 메뉴</h2>
        <div className="mt-3 space-y-4">
          {store.menus.map((menu) => (
            <article className="flex gap-3" key={menu.id}>
              <Image alt={menu.name} className="h-24 w-24 rounded-lg object-cover" height={96} src={menu.imageUrl} unoptimized width={96} />
              <div><h3 className="font-semibold">{menu.name}</h3><p className="mt-1 text-sm">{menu.price.toLocaleString()}원</p><p className="mt-2 text-sm text-stone-600">{menu.detail}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">리뷰</h2>
        <div className="mt-3 space-y-4">
          {store.reviews.map((review) => (
            <article className="rounded-xl border border-orange-100 p-4" key={review.id}>
              <p className="font-semibold">★ {review.review}</p><p className="mt-1 text-xs text-stone-500">{review.nickname} | {review.timestamp}</p><p className="mt-2 text-sm text-stone-700">{review.reviewContent}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-14 z-10 mx-auto flex w-full max-w-xl gap-2 bg-white p-3 shadow-[0_-1px_10px_3px_#cecece]">
        <button className="flex-1 rounded-xl bg-orange-100 py-3 font-semibold text-orange-700 disabled:opacity-50" disabled={!store.waitingFlag} onClick={() => setModal("wait")} type="button">
          {store.waitingFlag ? "웨이팅 가능" : "웨이팅 불가"}
        </button>
        <button className="flex-1 rounded-xl bg-orange-500 py-3 font-semibold text-white disabled:opacity-50" disabled={!store.reservationFlag} onClick={() => setModal("reserve")} type="button">
          {store.reservationFlag ? "예약 가능" : "예약 불가"}
        </button>
      </div>

      {modal && <div className="fixed inset-0 z-20 grid place-items-center bg-black/40 p-5" role="dialog" aria-modal="true">
        <div className="w-full max-w-sm rounded-2xl bg-white p-5">
          <button className="float-right text-stone-500" onClick={() => setModal(null)} type="button">닫기</button>
          {modal === "photo" && <Image alt={`${store.name} 확대 사진`} className="mt-6 h-auto w-full rounded-xl" height={640} src={selectedImage} unoptimized width={640} />}
          {modal === "wait" && <div className="mt-6"><h2 className="text-xl font-semibold">웨이팅 신청</h2><p className="mt-2 text-sm">대기 예상 시간은 25분입니다.</p><Counter label="성인" value={adultCount} onChange={setAdultCount} /><Counter label="아동" value={childCount} onChange={setChildCount} /><button className="mt-5 w-full rounded-xl bg-orange-500 py-3 font-semibold text-white disabled:opacity-50" disabled={adultCount === 0} type="button">웨이팅 신청하기</button></div>}
          {modal === "reserve" && <div className="mt-6"><h2 className="text-xl font-semibold">예약 신청</h2><p className="mt-2 text-sm">예약 시간을 선택해주세요.</p><div className="mt-4 grid grid-cols-3 gap-2">{["10:00", "11:30", "13:00", "14:30", "17:00", "18:30", "19:00"].map((time) => <button className={reservationTime === time ? "rounded-lg bg-orange-500 p-2 text-white" : "rounded-lg bg-orange-50 p-2 text-orange-700"} key={time} onClick={() => setReservationTime(time)} type="button">{time}</button>)}</div><button className="mt-5 w-full rounded-xl bg-orange-500 py-3 font-semibold text-white disabled:opacity-50" disabled={!reservationTime} type="button">예약 신청하기</button></div>}
        </div>
      </div>}
    </main>
  );
}

function Counter({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <div className="mt-4 flex items-center justify-between"><span>{label}</span><div className="flex items-center gap-4"><button aria-label={`${label} 감소`} onClick={() => onChange(Math.max(0, value - 1))} type="button">−</button><span>{value}</span><button aria-label={`${label} 증가`} onClick={() => onChange(value + 1)} type="button">＋</button></div></div>;
}
