import { stores } from "@/server/stores";
import {
  addRecentSearch,
  addReview,
  cancelReservation,
  dateKey,
  emptyState,
  login,
  logout,
  pastReservations,
  reserve,
  reserveBlockReason,
  sanitize,
  toggleLike,
  unreadCount,
  upcomingReservations,
  type AppState,
} from "./state";

const NOW = new Date(2026, 11, 10, 15, 0).getTime();
const TODAY = dateKey(new Date(NOW));
const brunch = stores.find((store) => store.id === 8)!; // 대기 2팀, 예약 불가
const pizza = stores.find((store) => store.id === 4)!; // 예약 가능
const user: AppState = login(emptyState, " 테스터 ");
const pickRecords = ({ likedIds, reservations, reviews, alarms }: AppState) => ({ likedIds, reservations, reviews, alarms });

describe("예약", () => {
  test("확정하면 다가오는 예약에 들어가고 시각이 지나면 방문 완료가 된다", () => {
    const state = reserve(user, pizza, TODAY, "19:00", 4, NOW);
    const id = state.reservations[0].id;
    const afterVisit = new Date(2026, 11, 10, 19, 0).getTime();

    expect(upcomingReservations(state, NOW)).toHaveLength(1);
    expect(pastReservations(state, NOW)).toHaveLength(0);
    expect(upcomingReservations(state, afterVisit)).toHaveLength(0);
    expect(pastReservations(state, afterVisit)).toHaveLength(1);
    expect(addReview(state, id, 4, "도우가 쫄깃하고 맛있었습니다.", afterVisit).reviews).toHaveLength(1);
    expect(cancelReservation(state, id, afterVisit)).toBe(state);
  });

  test("지난 시간, 없는 시간, 중복, 예약 불가 매장은 막는다", () => {
    const booked = reserve(user, pizza, TODAY, "19:00", 2, NOW);

    expect(reserveBlockReason(user, pizza, TODAY, "13:00", NOW)).toMatch("지난 시간");
    expect(reserveBlockReason(user, pizza, TODAY, "19:30", NOW)).toMatch("예약할 수 없는");
    expect(reserveBlockReason(user, pizza, "2027-01-30", "19:00", NOW)).toMatch("예약할 수 없는");
    expect(reserveBlockReason(booked, pizza, TODAY, "19:00", NOW)).toMatch("이미 예약");
    expect(reserveBlockReason(user, brunch, TODAY, "19:00", NOW)).toMatch("받지 않아요");
    expect(reserve(booked, pizza, TODAY, "19:00", 2, NOW + 1)).toBe(booked);
    expect(reserve(user, pizza, TODAY, "19:00", 9, NOW)).toBe(user);
    expect(reserve(emptyState, pizza, TODAY, "19:00", 2, NOW)).toBe(emptyState);
  });

  test("취소한 예약은 지난 내역으로 가고 같은 시간에 다시 예약할 수 있다", () => {
    const booked = reserve(user, pizza, TODAY, "19:00", 2, NOW);
    const canceled = cancelReservation(booked, booked.reservations[0].id, NOW + 1);

    expect(upcomingReservations(canceled, NOW + 1)).toHaveLength(0);
    expect(pastReservations(canceled, NOW + 1)[0].status).toBe("canceled");
    expect(reserveBlockReason(canceled, pizza, TODAY, "19:00", NOW + 2)).toBeNull();
    expect(unreadCount(canceled)).toBe(2);
  });
});

test("찜은 로그인한 사용자만 켜고 끌 수 있다", () => {
  expect(toggleLike(emptyState, 1)).toBe(emptyState);
  expect(toggleLike(user, 1).likedIds).toEqual([1]);
  expect(toggleLike(toggleLike(user, 1), 1).likedIds).toEqual([]);
});

test("닉네임은 공백을 정리하고 길이를 검사한다", () => {
  expect(user.user).toEqual({ nickname: "테스터" });
  expect(login(emptyState, " 가 ")).toBe(emptyState);
  expect(login(emptyState, "열한글자가넘는닉네임이에요")).toBe(emptyState);
});

test("최근 검색어는 중복 없이 최신순으로 8개까지 남긴다", () => {
  const state = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "b"].reduce(addRecentSearch, emptyState);

  expect(state.recentSearches).toEqual(["b", "i", "h", "g", "f", "e", "d", "c"]);
  expect(addRecentSearch(state, "  ")).toBe(state);
});

test("저장된 값이 깨져 있으면 빈 상태로 되돌린다", () => {
  expect(sanitize("not an object")).toEqual(emptyState);
  expect(sanitize({ user: { nickname: 3 }, reviews: "x", likedIds: [1] })).toEqual({ ...emptyState, likedIds: [1] });
});

test("저장된 목록에서 모양이 틀린 원소만 버린다", () => {
  // 앱이 실제로 쓰는 모양을 모두 담는다: 웨이팅 리뷰, 취소한 예약, 확정 예약.
  const reviewed = addReview(login(emptyState, "테스터"), "w-1", 5, "반찬이 정갈하고 솥밥이 맛있었어요.", NOW, 5);
  const canceled = cancelReservation(reserve(reviewed, pizza, TODAY, "20:30", 4, NOW + 3), `r-${NOW + 3}`, NOW + 4);
  const saved = reserve(canceled, pizza, TODAY, "19:00", 2, NOW + 6);
  const [reservation] = saved.reservations;
  expect(saved.reservations.map((item) => item.status)).toEqual(["booked", "canceled"]);
  expect(saved.reviews).toHaveLength(1);
  const broken = {
    ...saved,
    likedIds: [8, "8", null],
    // 서버로 옮기기 전의 웨이팅 기록은 버린다.
    waits: [{ id: "w-1", storeId: 8, status: "waiting" }],
    reservations: [{ ...reservation, date: "내일" }, { ...reservation, time: 19 }, { ...reservation, storeId: 0 }, ...saved.reservations],
    reviews: [{ id: "v-1" }, ...saved.reviews],
    alarms: ["알림", { ...saved.alarms[0], href: "//example.com" }, { ...saved.alarms[0], href: "/\t/example.com" }, ...saved.alarms],
    recentSearches: ["라멘", 3],
  };

  // 저장소를 거친 값처럼 JSON 으로 한 번 돌린다.
  expect(sanitize(JSON.parse(JSON.stringify(broken)))).toEqual({ ...saved, likedIds: [8], recentSearches: ["라멘"] });
});

test("웨이팅 리뷰는 넘겨받은 매장에 한 방문당 한 번만 쓴다", () => {
  const content = "  팬케이크가 폭신하고 맛있었어요.  ";
  const reviewed = addReview(user, "w-1", 5, content, NOW, 8);

  expect(reviewed.reviews[0]).toMatchObject({ storeId: 8, visitId: "w-1", rating: 5, content: content.trim() });
  expect(addReview(reviewed, "w-1", 4, "같은 방문에 두 번째 리뷰는 안 돼요", NOW + 1, 8)).toBe(reviewed);
  expect(addReview(user, "w-1", 5, content, NOW)).toBe(user);
  expect(addReview(user, "w-1", 0, content, NOW, 8)).toBe(user);
  expect(addReview(user, "w-1", 5, "짧음", NOW, 8)).toBe(user);
});

test("로그아웃하면 기록을 닉네임에 묶어 보관하고, 같은 닉네임으로 돌아오면 되돌린다", () => {
  const used = addRecentSearch(toggleLike(reserve(login(emptyState, "테스터"), pizza, TODAY, "19:00", 2, NOW), 4), "라멘");
  const out = logout(used);

  // 로그아웃한 화면에는 최근 검색어만 남는다.
  expect({ ...out, savedUsers: [] }).toEqual({ ...emptyState, recentSearches: ["라멘"] });
  expect(logout(out)).toBe(out);
  expect(login(out, " 테스터 ")).toEqual(used);
});

test("다른 닉네임은 빈 기록으로 시작하고 서로의 기록을 물려받지 않는다", () => {
  const first = toggleLike(reserve(login(emptyState, "테스터"), pizza, TODAY, "19:00", 2, NOW), 4);
  // 로그아웃을 거치지 않고 닉네임을 바꿔도 앞사람의 기록은 보관된다.
  const second = toggleLike(login(first, "다른사람"), 1);

  expect(pickRecords(second)).toEqual({ likedIds: [1], reservations: [], reviews: [], alarms: [] });
  expect(second.savedUsers.map((entry) => entry.nickname)).toEqual(["테스터"]);

  const back = login(second, "테스터");
  expect(pickRecords(back)).toEqual(pickRecords(first));
  expect(back.savedUsers).toEqual([{ nickname: "다른사람", ...pickRecords(second) }]);
});

test("보관해 둔 기록도 읽을 때 원소마다 검사한다", () => {
  const stored = {
    savedUsers: [null, 3, { nickname: "" }, { likedIds: [1] }, { nickname: "테스터", likedIds: [4, "4"], reservations: [null], alarms: "x" }],
  };

  expect(sanitize(stored).savedUsers).toEqual([{ nickname: "테스터", likedIds: [4], reservations: [], reviews: [], alarms: [] }]);
});
