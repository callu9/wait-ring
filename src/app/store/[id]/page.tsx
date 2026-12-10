import { notFound } from "next/navigation";
import StoreDetailView from "@/components/store/StoreDetailView";
import { getStore } from "@/features/store/store";

export default async function StorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = getStore(Number(id));

  // "01", "1e0" 처럼 같은 매장을 가리키는 다른 표기는 주소로 받지 않는다.
  if (!store || String(store.id) !== id) notFound();

  return <StoreDetailView store={store} />;
}
