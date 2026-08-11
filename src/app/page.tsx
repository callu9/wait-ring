import Image from "next/image";
import Link from "next/link";
import StoreList from "@/components/discovery/StoreList";
import { storePreviews } from "@/features/discovery/search";
import locationImage from "@/image/location-logout.png";
import legacyStorage from "@/storage";

export default function HomePage() {
  const reviews = legacyStorage.reviewData.slice(0, 3) as { id: number; name: string; review: string; reviewContent: string }[];

  return (
    <main className="mx-auto w-full max-w-xl px-5 pb-8 pt-6">
      <div className="flex justify-between">
        <p className="text-sm font-bold text-[var(--primary)]">WAIT-RING</p>
        <Link aria-label="알림" className="grid size-11 place-items-center rounded-full text-sm font-bold text-[var(--primary)] hover:bg-[var(--surface-warm)]" href="/alarm">알림</Link>
      </div>
      <header className="mt-6">
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[var(--text-strong)]">
          기다림을 줄이고,<br /><span className="text-[var(--primary)]">맛있는 시간을 늘려요.</span>
        </h1>
        <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">지금 웨이팅 가능한 맛집을 빠르게 찾아보세요.</p>
      </header>
      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-[var(--text-strong)]">지금 인기 있는 맛집</h2>
        <div className="mt-4">
          <StoreList horizontal stores={storePreviews} />
        </div>
      </section>
      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-[var(--text-strong)]">내 주변 웨이팅</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
          <Image alt="로그인 후 주변 매장을 확인할 수 있습니다." className="h-auto w-full" src={locationImage} />
          <div className="px-4 pb-4 text-center"><p className="text-sm text-[var(--text-muted)]">로그인하면 내 주변 웨이팅 맛집을 볼 수 있어요.</p><Link className="mt-2 inline-flex min-h-11 items-center px-2 text-sm font-bold text-[var(--primary)] underline" href="/login">로그인하고 주변 맛집 보기</Link></div>
        </div>
      </section>
      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-[var(--text-strong)]">최근 작성된 리뷰</h2>
        <div className="mt-4 space-y-3">
          {reviews.map((review) => (
            <article className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5" key={review.id}>
              <div className="flex justify-between gap-3">
                <h3 className="font-bold text-[var(--text-strong)]">{review.name}</h3>
                <span className="text-sm font-bold text-[var(--primary)]">★ {review.review}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--text-muted)]">{review.reviewContent}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
