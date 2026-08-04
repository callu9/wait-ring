import Image from "next/image";
import Link from "next/link";
import StoreList from "@/components/discovery/StoreList";
import { storePreviews } from "@/features/discovery/search";
import locationImage from "@/image/location-logout.png";
import legacyStorage from "@/storage";

export default function HomePage() {
  const reviews = legacyStorage.reviewData.slice(0, 3) as { id: number; name: string; review: string; reviewContent: string }[];

  return (
    <main className="mx-auto w-full max-w-xl px-5 pb-8 pt-8">
      <div className="flex justify-end">
        <Link aria-label="알림" className="text-sm text-orange-600" href="/alarm">
          알림
        </Link>
      </div>
      <header className="mt-5">
        <h1 className="text-3xl font-bold leading-tight">
          쉽고 빠른 원격 웨이팅, <span className="text-orange-500">웨이링</span>
        </h1>
      </header>
      <section className="mt-10">
        <h2 className="text-xl font-semibold">인기 웨이팅 맛집</h2>
        <div className="mt-4">
          <StoreList horizontal stores={storePreviews} />
        </div>
      </section>
      <section className="mt-10">
        <h2 className="text-xl font-semibold">내 주변 웨이팅 맛집</h2>
        <div className="mt-4 overflow-hidden rounded-xl bg-orange-50">
          <Image alt="로그인 후 주변 매장을 확인할 수 있습니다." className="h-auto w-full" src={locationImage} />
        </div>
      </section>
      <section className="mt-10">
        <h2 className="text-xl font-semibold">최근 작성된 리뷰</h2>
        <div className="mt-4 space-y-3">
          {reviews.map((review) => (
            <article className="rounded-xl border border-orange-100 p-4" key={review.id}>
              <div className="flex justify-between gap-3">
                <h3 className="font-semibold">{review.name}</h3>
                <span className="text-sm text-orange-600">★ {review.review}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-sm text-stone-600">{review.reviewContent}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
