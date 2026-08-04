import SearchResults from "@/components/discovery/SearchResults";

export default async function SearchResultsPage({
  params,
}: {
  params: Promise<{ keyword: string }>;
}) {
  const { keyword } = await params;

  return <SearchResults keyword={keyword} />;
}
