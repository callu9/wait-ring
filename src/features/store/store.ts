// 매장 타입과 매장 값으로 계산하는 순수 함수. 서버와 브라우저가 함께 쓰므로 매장 데이터는 여기서 가져오지 않는다.

export type Menu = { name: string; price: number; detail: string; signature?: boolean };
export type StoreReview = { nickname: string; rating: number; content: string; date: string };

export type Store = {
  id: number;
  name: string;
  category: string;
  areaDong: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  reviewCount: number;
  liked: number;
  keywords: string[];
  openTime: string;
  closeTime: string;
  closeDay: string;
  images: string[];
  menus: Menu[];
  reviews: StoreReview[];
  waitingOpen: boolean;
  /** 현재 대기 중인 팀 수 */
  waitingTeams: number;
  /** 오늘 이미 입장한 팀 수. 대기번호 계산에 쓴다. */
  servedToday: number;
  minutesPerTeam: number;
  reservationOpen: boolean;
  reservationTimes: string[];
};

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
