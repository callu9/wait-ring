import type { StorePreview } from "@/features/discovery/search";
import StoreCard from "./StoreCard";

type StoreListProps = {
  stores: StorePreview[];
  horizontal?: boolean;
};

export default function StoreList({ stores, horizontal = false }: StoreListProps) {
  return (
    <div className={horizontal ? "flex snap-x gap-4 overflow-x-auto pb-3 pr-5" : "grid gap-4 sm:grid-cols-2"}>
      {stores.map((store) => (
        <StoreCard key={store.id} store={store} />
      ))}
    </div>
  );
}
