"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type SearchFormProps = {
  initialKeyword?: string;
};

export default function SearchForm({ initialKeyword = "" }: SearchFormProps) {
  const router = useRouter();
  const [keyword, setKeyword] = useState(initialKeyword);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedKeyword = keyword.trim();
    if (normalizedKeyword) router.push(`/search/${encodeURIComponent(normalizedKeyword)}`);
  }

  return (
    <form className="flex gap-2" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="store-search">
        매장 검색
      </label>
      <input
        className="min-w-0 flex-1 rounded-full border border-orange-200 bg-white px-4 py-3 outline-none focus:border-orange-500"
        id="store-search"
        onChange={(event) => setKeyword(event.target.value)}
        placeholder="검색어를 입력하세요."
        type="search"
        value={keyword}
      />
      <button className="rounded-full bg-orange-500 px-5 font-semibold text-white" type="submit">
        검색
      </button>
    </form>
  );
}
