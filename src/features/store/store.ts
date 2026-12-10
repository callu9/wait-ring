import { stores, type Store } from "@/data/stores";

export type { Store };
export { stores };

export function getStore(id: number): Store | null {
  return stores.find((store) => store.id === id) ?? null;
}

export function waitMinutes(teams: number, store: Store) {
  return teams * store.minutesPerTeam;
}

export type WaitStatusInfo = { tone: "open" | "now" | "closed"; label: string };

/** 목록과 상세에서 같은 문구로 대기 상태를 보여 주기 위한 요약. */
export function waitStatus(store: Store): WaitStatusInfo {
  if (!store.waitingOpen) {
    return { tone: "closed", label: store.reservationOpen ? "예약 전용" : "접수 마감" };
  }
  if (store.waitingTeams === 0) return { tone: "now", label: "바로 입장" };
  return { tone: "open", label: `대기 ${store.waitingTeams}팀 · 약 ${waitMinutes(store.waitingTeams, store)}분` };
}

/** 목업 평점에 내가 쓴 리뷰를 더해 다시 계산한다. */
export function storeRating(store: Store, myRatings: number[]) {
  const count = store.reviewCount + myRatings.length;
  const total = store.rating * store.reviewCount + myRatings.reduce((sum, rating) => sum + rating, 0);
  return { count, rating: count === 0 ? 0 : total / count };
}
