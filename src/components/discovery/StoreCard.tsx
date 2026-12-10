import Link from "next/link";
import type { Store } from "@/features/store/store";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { LikeButton } from "./LikeButton";
import { WaitBadge } from "./WaitBadge";

export function Rating({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 font-bold text-ink">
      <Icon className="size-3.5 text-brand" filled name="star" />
      <span className="sr-only">평점</span>
      {value.toFixed(1)}
    </span>
  );
}

/** 가로 캐러셀용 세로 카드. */
export default function StoreCard({ store }: { store: Store }) {
  return (
    <article className="relative w-44 shrink-0 snap-start">
      <Link className="block rounded-2xl" href={`/store/${store.id}`}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-fill">
          <Photo alt="" className="object-cover" fill sizes="176px" src={store.images[0]} />
        </div>
        <h3 className="mt-2.5 truncate text-[15px] font-bold text-ink">{store.name}</h3>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
          <Rating value={store.rating} />
          <span className="truncate">
            {store.category} · {store.areaDong}
          </span>
        </p>
        <div className="mt-1">
          <WaitBadge compact store={store} />
        </div>
      </Link>
      <LikeButton className="absolute right-1 top-1 bg-white/90 shadow-sm backdrop-blur" storeId={store.id} storeName={store.name} />
    </article>
  );
}

/** 목록용 가로 행. rank 를 주면 순위를 함께 보여 준다. */
export function StoreRow({ rank, store }: { store: Store; rank?: number }) {
  return (
    <article className="flex items-center gap-1">
      <Link className="flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl py-2.5" href={`/store/${store.id}`}>
        <div className="relative size-[88px] shrink-0 overflow-hidden rounded-2xl bg-fill">
          <Photo alt="" className="object-cover" fill sizes="88px" src={store.images[0]} />
          {rank && (
            <span className="absolute left-0 top-0 grid size-7 place-items-center rounded-br-xl bg-ink text-sm font-bold text-white">
              <span className="sr-only">순위 </span>
              {rank}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-bold text-ink">{store.name}</h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
            <Rating value={store.rating} />
            <span className="truncate">
              {store.category} · {store.areaDong}
            </span>
          </p>
          <div className="mt-1.5">
            <WaitBadge store={store} />
          </div>
        </div>
      </Link>
      <LikeButton storeId={store.id} storeName={store.name} />
    </article>
  );
}
