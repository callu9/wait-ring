import { notFound } from "next/navigation";
import StoreDetailView from "@/components/store/StoreDetailView";
import { getStoreDetail } from "@/features/store/store";

export default async function StorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = getStoreDetail(Number(id));

  if (!store) notFound();

  return <StoreDetailView store={store} />;
}
