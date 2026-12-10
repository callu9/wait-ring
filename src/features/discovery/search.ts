import type { Store } from "@/data/stores";
import { waitMinutes } from "@/features/store/store";

export type AvailabilityFilter = "all" | "waiting" | "reservation";
export type StoreSort = "recommended" | "rating" | "liked" | "wait";

export const popularKeywords = ["버거", "라멘", "오마카세", "피자", "브런치", "성수동"];

/** URL 세그먼트를 화면·입력·필터가 함께 쓰는 검색어로 바꾼다. 잘못된 인코딩은 원문을 쓴다. */
export function decodeKeyword(raw: string) {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

/** 검색 결과 주소로 쓸 수 있는 검색어인지. "." 과 ".." 은 주소에서 현재·상위 경로로 읽혀 결과 화면에 닿지 못한다. */
export function isSearchable(keyword: string) {
  return keyword !== "" && keyword !== "." && keyword !== "..";
}

export function filterStores(stores: Store[], keyword: string, availability: AvailabilityFilter = "all") {
  const query = keyword.trim().toLowerCase();

  return stores.filter((store) => {
    const searchable = [store.name, store.areaDong, store.category, ...store.keywords, ...store.menus.map((menu) => menu.name)]
      .join("\n")
      .toLowerCase();
    const matchesAvailability =
      availability === "all" ||
      (availability === "waiting" && store.waitingOpen) ||
      (availability === "reservation" && store.reservationOpen);

    return searchable.includes(query) && matchesAvailability;
  });
}

export function sortStores(stores: Store[], sort: StoreSort) {
  const sorted = [...stores];

  if (sort === "rating") return sorted.sort((a, b) => b.rating - a.rating);
  if (sort === "liked") return sorted.sort((a, b) => b.liked - a.liked);
  if (sort === "wait") {
    // 웨이팅을 받지 않는 매장은 대기 시간을 비교할 수 없으므로 뒤로 보낸다.
    return sorted.sort(
      (a, b) =>
        Number(b.waitingOpen) - Number(a.waitingOpen) ||
        waitMinutes(a.waitingTeams, a) - waitMinutes(b.waitingTeams, b),
    );
  }
  return sorted;
}
