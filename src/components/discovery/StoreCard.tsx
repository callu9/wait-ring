import Image from "next/image";
import Link from "next/link";
import type { StorePreview } from "@/features/discovery/search";

export default function StoreCard({ store }: { store: StorePreview }) {
  return (
    <article className="w-56 shrink-0 snap-start overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3 shadow-[0_8px_24px_rgba(36,21,14,0.06)]">
      <Link className="block rounded-xl" href={`/store/${store.id}`}>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
          <Image
            alt={`${store.name} 매장 이미지`}
            className="object-cover"
            fill
            sizes="(max-width: 640px) 50vw, 208px"
            src={store.imageUrl}
            unoptimized
          />
        </div>
        <h3 className="mt-3 text-base font-extrabold text-[var(--text-strong)]">{store.name}</h3>
      </Link>
      <div className="mt-1 flex items-center justify-between text-sm text-[var(--text-muted)]">
        <span>{store.areaDong}</span>
        <span>★ {store.review}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-bold">
        <span className={store.waitingFlag ? "rounded-full bg-[var(--primary-soft)] px-2.5 py-1.5 text-[var(--primary)]" : "rounded-full bg-stone-100 px-2.5 py-1.5 text-stone-600"}>{store.waitingFlag ? "웨이팅 가능" : "웨이팅 마감"}</span>
        <span className={store.reservationFlag ? "rounded-full bg-[var(--primary-soft)] px-2.5 py-1.5 text-[var(--primary)]" : "rounded-full bg-stone-100 px-2.5 py-1.5 text-stone-600"}>{store.reservationFlag ? "예약 가능" : "예약 마감"}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {store.keyword.map((keyword) => (
          <span className="rounded-full bg-[var(--surface-warm)] px-2 py-1 text-xs text-[var(--text-muted)]" key={keyword}>
            #{keyword}
          </span>
        ))}
      </div>
    </article>
  );
}
