"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AppButton } from "@/components/ui/AppButton";
import { IconButton } from "@/components/ui/IconButton";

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
    <form className="space-y-2" onSubmit={handleSubmit}>
      <label className="block text-sm font-bold text-[var(--text-strong)]" htmlFor="store-search">매장 검색</label>
      <div className="flex gap-2">
      <div className="relative min-w-0 flex-1">
      <input
        className="min-h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] py-3 pl-4 pr-12 text-base text-[var(--text-strong)] placeholder:text-[var(--text-muted)]"
        id="store-search"
        onChange={(event) => setKeyword(event.target.value)}
        placeholder="검색어를 입력하세요."
        type="search"
        value={keyword}
      />
      {keyword && <IconButton aria-label="검색어 지우기" className="absolute right-0 top-0" onClick={() => setKeyword("")}>×</IconButton>}
      </div>
      <AppButton type="submit">검색</AppButton>
      </div>
    </form>
  );
}
