"use client";

import Link from "next/link";
import SearchForm from "./SearchForm";

const popularKeywords = ["고든램지", "버거", "함바그", "곱창", "영등포"];
const recommendedKeywords = ["키워드", "함바그"];

export default function SearchLanding() {
  return (
    <main className="mx-auto w-full max-w-xl px-5 pt-10">
      <header>
        <h1 className="text-2xl font-bold">검색</h1>
        <p className="mt-1 text-sm text-stone-600">오늘은 어느 맛집에서 웨이링 할까요?</p>
      </header>
      <div className="mt-6">
        <SearchForm />
      </div>
      <section className="mt-10">
        <h2 className="text-lg font-semibold">인기 검색어</h2>
        <ol className="mt-3 space-y-3">
          {popularKeywords.map((keyword, index) => (
            <li key={keyword}>
              <Link className="flex gap-3" href={`/search/${encodeURIComponent(keyword)}`}>
                <span className="font-bold text-orange-500">{index + 1}</span>
                {keyword}
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-10">
        <h2 className="text-lg font-semibold">추천 검색어</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {recommendedKeywords.map((keyword) => (
            <Link
              className="rounded-full bg-orange-50 px-3 py-2 text-sm text-orange-700"
              href={`/search/${encodeURIComponent(keyword)}`}
              key={keyword}
            >
              #{keyword}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
