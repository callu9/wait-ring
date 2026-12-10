"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { filterStores, popularKeywords, sortStores, type AvailabilityFilter, type StoreSort } from "@/features/discovery/search";
import type { Store } from "@/features/store/store";
import { addRecentSearch } from "@/features/user/state";
import { update } from "@/features/user/useAppState";
import SearchForm from "./SearchForm";
import StoreList from "./StoreList";
import { BackButton } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChip } from "@/components/ui/FilterChip";
import { KeywordLink } from "@/components/ui/KeywordLink";

const filters: { label: string; value: AvailabilityFilter }[] = [
  { label: "전체", value: "all" },
  { label: "웨이팅 가능", value: "waiting" },
  { label: "예약 가능", value: "reservation" },
];

/** keyword 는 이미 디코딩된 검색어이고, stores 는 서버가 그 검색어로 찾은 매장이다. 필터와 정렬만 여기서 한다. */
export default function SearchResults({ keyword, stores }: { keyword: string; stores: Store[] }) {
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  const [sort, setSort] = useState<StoreSort>("recommended");
  const results = useMemo(() => sortStores(filterStores(stores, keyword, availability), sort), [availability, keyword, sort, stores]);

  useEffect(() => {
    update((state) => addRecentSearch(state, keyword));
  }, [keyword]);

  return (
    <main className="pb-10">
      <div className="sticky top-0 z-20 flex items-center gap-1 bg-surface/95 py-2 pl-2 pr-5 backdrop-blur">
        <BackButton fallbackHref="/search" />
        <SearchForm initialKeyword={keyword} key={keyword} />
      </div>

      <div aria-label="검색 필터" className="no-scrollbar mt-2 flex gap-2 overflow-x-auto px-5" role="group">
        {filters.map((filter) => (
          <FilterChip key={filter.value} onClick={() => setAvailability(filter.value)} selected={availability === filter.value}>
            {filter.label}
          </FilterChip>
        ))}
      </div>

      <section className="mt-5 px-5">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <h1 aria-live="polite" className="min-w-0 text-base font-bold text-ink">
            <span className="text-brand-ink">{keyword}</span> 검색 결과 {results.length}곳
          </h1>
          <label className="sr-only" htmlFor="store-sort">
            정렬
          </label>
          <select
            className="min-h-11 shrink-0 rounded-lg bg-transparent pl-2 text-sm font-bold text-body"
            id="store-sort"
            onChange={(event) => setSort(event.target.value as StoreSort)}
            value={sort}
          >
            <option value="recommended">추천순</option>
            <option value="rating">평점순</option>
            <option value="liked">찜 많은 순</option>
            <option value="wait">대기 짧은 순</option>
          </select>
        </div>

        {results.length > 0 ? (
          <div className="-mr-3">
            <StoreList stores={results} />
          </div>
        ) : (
          <EmptyState
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {popularKeywords.slice(0, 4).map((item) => (
                  <KeywordLink href={`/search/${encodeURIComponent(item)}`} key={item}>
                    {item}
                  </KeywordLink>
                ))}
              </div>
            }
            description={
              availability === "all"
                ? `"${keyword}"와 맞는 매장이 없어요. 이런 검색어는 어때요?`
                : "조건에 맞는 매장이 없어요. 필터를 전체로 바꾸거나 다른 검색어로 찾아보세요."
            }
            icon="search"
            title="검색 결과가 없어요"
          />
        )}
        {results.length === 0 && (
          <p className="text-center">
            <Link className="inline-flex min-h-11 items-center px-2 text-sm font-bold text-body underline" href="/search">
              검색 화면으로 돌아가기
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}
