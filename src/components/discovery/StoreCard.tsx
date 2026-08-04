import Image from "next/image";
import Link from "next/link";
import type { StorePreview } from "@/features/discovery/search";

export default function StoreCard({ store }: { store: StorePreview }) {
  return (
    <article className="w-52 shrink-0 rounded-xl border border-orange-100 bg-white p-3 shadow-sm">
      <Link className="block" href={`/store/${store.id}`}>
        <div className="relative aspect-square w-full overflow-hidden rounded-lg">
          <Image
            alt={`${store.name} 매장 이미지`}
            className="object-cover"
            fill
            sizes="(max-width: 640px) 50vw, 208px"
            src={store.imageUrl}
            unoptimized
          />
        </div>
        <h3 className="mt-3 font-semibold text-stone-900">{store.name}</h3>
      </Link>
      <div className="mt-1 flex items-center justify-between text-sm text-stone-600">
        <span>{store.areaDong}</span>
        <span>★ {store.review}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {store.keyword.map((keyword) => (
          <span className="rounded-full bg-orange-50 px-2 py-1 text-xs text-orange-700" key={keyword}>
            #{keyword}
          </span>
        ))}
      </div>
    </article>
  );
}
