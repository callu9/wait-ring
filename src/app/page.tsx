import Link from "next/link";
import StoreList from "@/components/discovery/StoreList";
import { Rating } from "@/components/discovery/StoreCard";
import { Icon, Logo } from "@/components/ui/Icon";
import { KeywordLink } from "@/components/ui/KeywordLink";
import { AlarmBell, HomeTicket } from "@/components/waiting/HomeStatus";
import { sortStores } from "@/features/discovery/search";
import { listStores } from "@/server/stores";

// 대기 팀 수가 요청마다 달라진다. 미리 그려 두면 빌드 때 값에 멈춘다.
export const dynamic = "force-dynamic";

function SectionTitle({ children, description }: { children: string; description?: string }) {
  return (
    <div className="px-5">
      <h2 className="text-xl font-extrabold tracking-tight text-ink">{children}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
    </div>
  );
}

export default function HomePage() {
  const stores = listStores();
  const categories = [...new Set(stores.map((store) => store.category))];
  const shortWaitStores = sortStores(stores.filter((store) => store.waitingOpen), "wait");
  const popularStores = sortStores(stores, "liked").slice(0, 5);
  const recentReviews = stores
    .flatMap((store) => store.reviews.map((review) => ({ ...review, store })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  return (
    <main className="pb-10">
      <div className="flex min-h-16 items-center justify-between px-5 pr-3 pt-2">
        <Logo />
        <AlarmBell />
      </div>

      <HomeTicket />

      <header className="px-5 pt-2">
        <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-ink">
          줄은 웨이링이 설게요.{" "}
          <br />
          <span className="text-brand-ink">순서가 오면 알려드려요.</span>
        </h1>
        <Link className="mt-5 flex min-h-12 items-center gap-2.5 rounded-xl bg-fill px-4 text-muted transition-colors hover:bg-line" href="/search">
          <Icon name="search" />
          매장, 지역, 메뉴 검색
        </Link>
      </header>

      <nav aria-label="카테고리" className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-5">
        {categories.map((category) => (
          <KeywordLink href={`/search/${encodeURIComponent(category)}`} key={category}>
            {category}
          </KeywordLink>
        ))}
      </nav>

      <section className="mt-10">
        <SectionTitle description="지금 걸면 가장 빨리 들어갈 수 있어요.">지금 웨이팅 짧은 곳</SectionTitle>
        <div className="mt-4">
          <StoreList horizontal stores={shortWaitStores} />
        </div>
      </section>

      <section className="mt-10">
        <SectionTitle description="찜이 많은 순서예요.">인기 맛집</SectionTitle>
        <div className="mt-2 px-5 pr-2">
          <StoreList ranked stores={popularStores} />
        </div>
      </section>

      <section className="mt-10">
        <SectionTitle>최근 리뷰</SectionTitle>
        <div className="mt-4 space-y-3 px-5">
          {recentReviews.map((review) => (
            <Link className="block rounded-2xl bg-fill p-4 transition-colors hover:bg-line" href={`/store/${review.store.id}`} key={`${review.store.id}-${review.nickname}`}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <h3 className="truncate font-bold text-ink">{review.store.name}</h3>
                <Rating value={review.rating} />
              </div>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-body">{review.content}</p>
              <p className="mt-2 text-xs text-muted">{review.nickname}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
