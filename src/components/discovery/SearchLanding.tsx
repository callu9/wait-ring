"use client";

import Link from "next/link";
import SearchForm from "./SearchForm";
import { KeywordLink } from "@/components/ui/KeywordLink";
import { PageHeader } from "@/components/layout/PageHeader";

const popularKeywords = ["고든램지", "버거", "함바그", "곱창", "영등포"];
const recommendedKeywords = ["키워드", "함바그"];

export default function SearchLanding() {
  return (
    <main className="mx-auto w-full max-w-xl px-5 pt-6">
      <PageHeader title="맛집 찾기" />
      <p className="mt-1 text-sm text-[var(--text-muted)]">오늘은 어느 맛집에서 웨이링 할까요?</p>
      <div className="mt-6">
        <SearchForm />
      </div>
      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-[var(--text-strong)]">인기 검색어</h2>
        <ol className="mt-3 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
          {popularKeywords.map((keyword, index) => (
            <li key={keyword}>
              <Link className="flex min-h-12 items-center gap-3 border-b border-[var(--line)] px-4 last:border-0" href={`/search/${encodeURIComponent(keyword)}`}>
                <span className="font-extrabold text-[var(--primary)]">{index + 1}</span>
                {keyword}
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-[var(--text-strong)]">추천 검색어</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {recommendedKeywords.map((keyword) => (
            <KeywordLink href={`/search/${encodeURIComponent(keyword)}`} key={keyword}>#{keyword}</KeywordLink>
          ))}
        </div>
      </section>
    </main>
  );
}
