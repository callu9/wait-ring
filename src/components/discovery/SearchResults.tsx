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
      <SearchForm initialKeyword={keyword} />
      <div className="mt-6 flex items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="검색 필터">
          {filters.map((filter) => (
            <button
              className={
                availability === filter.value
                  ? "rounded-full bg-orange-500 px-3 py-2 text-sm text-white"
                  : "rounded-full bg-orange-50 px-3 py-2 text-sm text-orange-700"
              }
              key={filter.value}
              onClick={() => setAvailability(filter.value)}
              type="button"
            >
              {filter.label}
            </button>
          ))}
        </div>
        {stores.length > 0 && (
          <label className="sr-only" htmlFor="store-sort">
            검색 결과 정렬
          </label>
        )}
        {stores.length > 0 && (
          <select
            className="rounded-lg border border-orange-200 bg-white px-2 py-2 text-sm"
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
        <h1 className="sr-only">{keyword} 검색 결과</h1>
        {stores.length > 0 ? (
          <StoreList stores={stores} />
        ) : (
          <p className="rounded-xl bg-orange-50 p-6 text-center text-stone-600">검색 결과가 없습니다.</p>
        )}
      </section>
    </main>
  );
}
