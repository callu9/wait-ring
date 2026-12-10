import { redirect } from "next/navigation";
import SearchResults from "@/components/discovery/SearchResults";
import { decodeKeyword, filterStores, isSearchable } from "@/features/discovery/search";
import { listStores } from "@/server/stores";

export default async function SearchResultsPage({ params }: { params: Promise<{ keyword: string }> }) {
  const keyword = decodeKeyword((await params).keyword);

  // 공백뿐이거나 주소로 쓸 수 없는 검색어는 결과 대신 검색 첫 화면으로 보낸다.
  if (!isSearchable(keyword)) redirect("/search");

  return <SearchResults keyword={keyword} stores={filterStores(listStores(), keyword)} />;
}
