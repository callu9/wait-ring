"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { isSearchable } from "@/features/discovery/search";

export default function SearchForm({ initialKeyword = "" }: { initialKeyword?: string }) {
  const router = useRouter();
  const [keyword, setKeyword] = useState(initialKeyword);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedKeyword = keyword.trim();
    if (isSearchable(normalizedKeyword)) router.push(`/search/${encodeURIComponent(normalizedKeyword)}`);
  }

  return (
    <form className="flex min-h-12 min-w-0 flex-1 items-center rounded-xl bg-fill focus-within:ring-2 focus-within:ring-ink" onSubmit={handleSubmit} role="search">
      <button aria-label="검색" className="grid size-12 shrink-0 place-items-center text-muted" type="submit">
        <Icon name="search" />
      </button>
      <label className="sr-only" htmlFor="store-search">
        매장 검색
      </label>
      <input
        autoComplete="off"
        className="h-12 min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        enterKeyHint="search"
        id="store-search"
        onChange={(event) => setKeyword(event.target.value)}
        placeholder="매장, 지역, 메뉴 검색"
        type="search"
        value={keyword}
      />
      {keyword && (
        <button aria-label="검색어 지우기" className="grid size-12 shrink-0 place-items-center text-muted" onClick={() => setKeyword("")} type="button">
          <Icon className="size-4" name="close" />
        </button>
      )}
    </form>
  );
}
