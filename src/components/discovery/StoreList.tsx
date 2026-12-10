import type { Store } from "@/features/store/store";
import StoreCard, { StoreRow } from "./StoreCard";

export default function StoreList({ horizontal = false, ranked = false, stores }: { stores: Store[]; horizontal?: boolean; ranked?: boolean }) {
  if (horizontal) {
    return (
      <div className="no-scrollbar flex snap-x gap-3.5 overflow-x-auto px-5 pb-1 scroll-px-5">
        {stores.map((store) => (
          <StoreCard key={store.id} store={store} />
        ))}
      </div>
    );
  }

  return (
    <div className="divide-y divide-line">
      {stores.map((store, index) => (
        <StoreRow key={store.id} rank={ranked ? index + 1 : undefined} store={store} />
      ))}
    </div>
  );
}
