"use client";

import { useMemo, useState } from "react";
import {
  filterStores,
  sortStores,
  storePreviews,
  type AvailabilityFilter,
  type StoreSort,
} from "@/features/discovery/search";
import SearchForm from "./SearchForm";
import StoreList from "./StoreList";
import { FilterChip } from "@/components/ui/FilterChip";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/layout/PageHeader";
import Link from "next/link";

const filters: { label: string; value: AvailabilityFilter }[] = [
  { label: "전체", value: "all" },
  { label: "웨이팅 가능", value: "waiting" },
  { label: "예약 가능", value: "reservation" },
];

export default function SearchResults({ keyword }: { keyword: string }) {
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  const [sort, setSort] = useState<StoreSort>("default");
  const stores = useMemo(
    () => sortStores(filterStores(storePreviews, keyword, availability), sort),
    [availability, keyword, sort],
  );

  return (
    <main className="mx-auto w-full max-w-xl px-5 pt-6">
      <PageHeader backHref="/search" title="검색 결과" />
      <SearchForm initialKeyword={keyword} />
      <div className="mt-6 flex items-center justify-between gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="검색 필터">
          {filters.map((filter) => (
            <FilterChip
              key={filter.value}
              onClick={() => setAvailability(filter.value)}
              selected={availability === filter.value}
              type="button"
            >
              {filter.label}
            </FilterChip>
          ))}
        </div>
        {stores.length > 0 && (
          <label className="sr-only" htmlFor="store-sort">
            검색 결과 정렬
          </label>
        )}
        {stores.length > 0 && (
          <select
            className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-sm"
            id="store-sort"
            onChange={(event) => setSort(event.target.value as StoreSort)}
            value={sort}
          >
            <option value="default">기본 순</option>
            <option value="review">인기 순</option>
            <option value="liked">좋아요 순</option>
          </select>
        )}
      </div>
      <section className="mt-6">
        <h2 className="text-lg font-extrabold text-[var(--text-strong)]"><span className="text-[var(--primary)]">{keyword}</span> 검색 결과</h2>
        {stores.length > 0 ? (
          <StoreList stores={stores} />
        ) : (
          <div className="mt-4"><EmptyState action={<Link className="inline-flex min-h-11 items-center px-2 font-bold text-[var(--primary)] underline" href="/search">다시 검색하기</Link>} description={`“${keyword}”와 일치하는 매장을 찾지 못했어요.`} title="검색 결과가 없습니다." /></div>
        )}
      </section>
    </main>
  );
}
