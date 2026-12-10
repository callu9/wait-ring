"use client";

import Link from "next/link";
import SearchForm from "./SearchForm";
import { Icon } from "@/components/ui/Icon";
import { KeywordLink } from "@/components/ui/KeywordLink";
import { PageHeader } from "@/components/layout/PageHeader";
import { popularKeywords } from "@/features/discovery/search";
import { clearRecentSearches, removeRecentSearch } from "@/features/user/state";
import { update, useAppState } from "@/features/user/useAppState";

const searchHref = (keyword: string) => `/search/${encodeURIComponent(keyword)}`;

export default function SearchLanding() {
  const { recentSearches } = useAppState();

  return (
    <main className="pb-10">
      <PageHeader title="검색" />
      <div className="mt-2 flex px-5">
        <SearchForm />
      </div>

      {recentSearches.length > 0 && (
        <section className="mt-8 px-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">최근 검색어</h2>
            <button className="min-h-11 px-1 text-sm text-muted underline" onClick={() => update(clearRecentSearches)} type="button">
              전체 삭제
            </button>
          </div>
          <ul className="mt-1 flex flex-wrap gap-2">
            {recentSearches.map((keyword) => (
              <li className="flex items-center rounded-full bg-fill" key={keyword}>
                <Link className="flex min-h-11 items-center pl-4 pr-1 text-sm font-bold text-body" href={searchHref(keyword)}>
                  {keyword}
                </Link>
                <button
                  aria-label={`${keyword} 검색어 삭제`}
                  className="grid size-11 place-items-center text-muted"
                  onClick={() => update((state) => removeRecentSearch(state, keyword))}
                  type="button"
                >
                  <Icon className="size-3.5" name="close" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8 px-5">
        <h2 className="text-lg font-bold text-ink">인기 검색어</h2>
        <ol className="mt-2 grid grid-cols-2 gap-x-4">
          {popularKeywords.map((keyword, index) => (
            <li key={keyword}>
              <Link className="flex min-h-12 items-center gap-3 border-b border-line text-ink" href={searchHref(keyword)}>
                <span className="w-4 text-center font-extrabold tabular-nums text-brand-ink">{index + 1}</span>
                {keyword}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8 px-5">
        <h2 className="text-lg font-bold text-ink">상황별로 찾기</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {["혼밥", "기념일", "모임", "와인", "커피"].map((keyword) => (
            <KeywordLink href={searchHref(keyword)} key={keyword}>
              {keyword}
            </KeywordLink>
          ))}
        </div>
      </section>
    </main>
  );
}
