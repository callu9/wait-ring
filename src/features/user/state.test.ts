import { stores } from "@/server/stores";
import {
  activeWait,
  addRecentSearch,
  addReview,
  advanceWait,
  cancelReservation,
  cancelWait,
  dateKey,
  emptyState,
  enterWait,
  joinWait,
  login,
  logout,
  pastReservations,
  reserve,
  reserveBlockReason,
  sanitize,
  toggleLike,
  unreadCount,
  upcomingReservations,
  waitBlockReason,
  type AppState,
} from "./state";

const NOW = new Date(2026, 11, 10, 15, 0).getTime();
const TODAY = dateKey(new Date(NOW));
const brunch = stores.find((store) => store.id === 8)!; // 대기 2팀, 예약 불가
const hansang = stores.find((store) => store.id === 5)!; // 대기 0팀, 예약 가능
const dimsum = stores.find((store) => store.id === 7)!; // 웨이팅·예약 마감
const pizza = stores.find((store) => store.id === 4)!; // 예약 가능
const user: AppState = login(emptyState, " 테스터 ");
const pickRecords = ({ likedIds, waits, reservations, reviews, alarms }: AppState) => ({ likedIds, waits, reservations, reviews, alarms });

describe("웨이팅", () => {
  test("등록하면 대기번호와 앞 팀 수가 정해지고 알림이 생긴다", () => {
    const state = joinWait(user, brunch, 2, 1, NOW);

    expect(activeWait(state)).toMatchObject({ storeId: 8, number: 67, ahead: 2, status: "waiting", adults: 2, children: 1 });
    expect(state.alarms[0].title).toBe("웨이팅이 등록됐어요");
  });

  test("로그인하지 않았거나 인원이 잘못되면 등록되지 않는다", () => {
    expect(joinWait(emptyState, brunch, 2, 0, NOW)).toBe(emptyState);
    expect(joinWait(user, brunch, 0, 2, NOW)).toBe(user);
    expect(joinWait(user, brunch, 8, 3, NOW)).toBe(user);
  });

  test("접수가 마감됐거나 이미 웨이팅 중이면 이유를 알려 주고 막는다", () => {
    const waiting = joinWait(user, brunch, 2, 0, NOW);

    expect(waitBlockReason(user, dimsum)).toMatch("마감");
    expect(waitBlockReason(waiting, brunch)).toMatch("이미 이 매장");
    expect(waitBlockReason(waiting, hansang)).toBe(`${brunch.name}에 웨이팅 중이에요. 웨이팅은 한 번에 한 곳만 걸 수 있어요.`);
    expect(joinWait(waiting, hansang, 2, 0, NOW + 1)).toBe(waiting);
  });

  test("앞 팀이 모두 입장하면 호출되고, 입장 완료 뒤 리뷰를 쓸 수 있다", () => {
    let state = joinWait(user, brunch, 2, 0, NOW);
    const id = activeWait(state)!.id;

    state = advanceWait(state, id, NOW + 1);
    expect(activeWait(state)).toMatchObject({ ahead: 1, status: "waiting" });
    expect(addReview(state, id, 5, "아직 입장하지 않았는데 쓰는 리뷰", NOW + 2)).toBe(state);

    state = advanceWait(state, id, NOW + 2);
    expect(activeWait(state)).toMatchObject({ ahead: 0, status: "called" });
    expect(state.alarms[0].title).toBe("입장 차례예요");
    expect(advanceWait(state, id, NOW + 3)).toBe(state);

    state = enterWait(state, id, NOW + 4);
    expect(activeWait(state)).toBeNull();
    expect(state.waits[0]).toMatchObject({ status: "done", endedAt: NOW + 4 });

    const reviewed = addReview(state, id, 5, "  팬케이크가 폭신하고 맛있었어요.  ", NOW + 5);
    expect(reviewed.reviews[0]).toMatchObject({ storeId: 8, visitId: id, rating: 5, content: "팬케이크가 폭신하고 맛있었어요." });
    expect(addReview(reviewed, id, 4, "같은 방문에 두 번째 리뷰는 안 돼요", NOW + 6)).toBe(reviewed);
    expect(addReview(state, id, 0, "별점이 없는 리뷰는 받지 않아요", NOW + 6)).toBe(state);
    expect(addReview(state, id, 5, "짧음", NOW + 6)).toBe(state);
  });

  test("대기 팀이 없으면 등록하자마자 호출된다", () => {
    const state = joinWait(user, hansang, 2, 0, NOW);

    expect(activeWait(state)?.status).toBe("called");
    expect(state.alarms.map((alarm) => alarm.title)).toEqual(["입장 차례예요", "웨이팅이 등록됐어요"]);
    expect(new Set(state.alarms.map((alarm) => alarm.id)).size).toBe(2);
  });

  test("취소하면 다른 매장에 다시 등록할 수 있다", () => {
    const waiting = joinWait(user, brunch, 2, 0, NOW);
    const canceled = cancelWait(waiting, activeWait(waiting)!.id, NOW + 1);

    expect(activeWait(canceled)).toBeNull();
    expect(canceled.waits[0].status).toBe("canceled");
    expect(activeWait(joinWait(canceled, hansang, 2, 0, NOW + 2))?.storeId).toBe(5);
  });
});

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
  expect(sanitize({ user: { nickname: 3 }, waits: "x", likedIds: [1] })).toEqual({ ...emptyState, likedIds: [1] });
});

test("저장된 목록에서 모양이 틀린 원소만 버린다", () => {
  // 앱이 실제로 쓰는 모양을 모두 담는다: 끝난 웨이팅(endedAt), 리뷰, 취소한 예약, 진행 중 웨이팅, 확정 예약.
  const visited = enterWait(joinWait(login(emptyState, "테스터"), hansang, 2, 1, NOW), `w-${NOW}`, NOW + 1);
  const reviewed = addReview(visited, `w-${NOW}`, 5, "반찬이 정갈하고 솥밥이 맛있었어요.", NOW + 2);
  const canceled = cancelReservation(reserve(reviewed, pizza, TODAY, "20:30", 4, NOW + 3), `r-${NOW + 3}`, NOW + 4);
  const saved = reserve(joinWait(canceled, brunch, 2, 0, NOW + 5), pizza, TODAY, "19:00", 2, NOW + 6);
  const [wait] = saved.waits;
  const [reservation] = saved.reservations;
  expect(saved.waits.map((item) => item.status)).toEqual(["waiting", "done"]);
  expect(saved.reservations.map((item) => item.status)).toEqual(["booked", "canceled"]);
  expect(saved.reviews).toHaveLength(1);
  const broken = {
    ...saved,
    likedIds: [8, "8", null],
    waits: [null, {}, { ...wait, status: "unknown" }, { ...wait, storeId: "8" }, { ...wait, storeId: 0 }, { ...wait, storeName: 8 }, ...saved.waits],
    reservations: [{ ...reservation, date: "내일" }, { ...reservation, time: 19 }, ...saved.reservations],
    reviews: [{ id: "v-1" }, ...saved.reviews],
    alarms: ["알림", { ...saved.alarms[0], href: "//example.com" }, { ...saved.alarms[0], href: "/\t/example.com" }, ...saved.alarms],
    recentSearches: ["라멘", 3],
  };

  // 저장소를 거친 값처럼 JSON 으로 한 번 돌린다.
  expect(sanitize(JSON.parse(JSON.stringify(broken)))).toEqual({ ...saved, likedIds: [8], recentSearches: ["라멘"] });
});

test("매장 이름이 없던 예전 기록도 읽고, 알림에는 '매장'으로 쓴다", () => {
  const waiting = joinWait(user, brunch, 2, 0, NOW);
  expect(waiting.waits[0].storeName).toBe(brunch.name);

  // JSON 으로 저장되면 undefined 필드는 빠진다.
  const old = { ...waiting.waits[0], storeName: undefined };
  const loaded = sanitize(JSON.parse(JSON.stringify({ ...waiting, waits: [old] })));

  expect(loaded.waits).toEqual([old]);
  expect(waitBlockReason(loaded, hansang)).toMatch(/^매장에 웨이팅 중이에요/);
  expect(cancelWait(loaded, old.id, NOW + 1).alarms[0].body).toBe(`매장 · 대기번호 ${old.number}번`);
});

test("로그아웃하면 기록을 닉네임에 묶어 보관하고, 같은 닉네임으로 돌아오면 되돌린다", () => {
  const used = addRecentSearch(toggleLike(joinWait(login(emptyState, "테스터"), brunch, 2, 0, NOW), 4), "라멘");
  const out = logout(used);

  // 로그아웃한 화면에는 최근 검색어만 남는다.
  expect({ ...out, savedUsers: [] }).toEqual({ ...emptyState, recentSearches: ["라멘"] });
  expect(logout(out)).toBe(out);
  expect(login(out, " 테스터 ")).toEqual(used);
});

test("다른 닉네임은 빈 기록으로 시작하고 서로의 기록을 물려받지 않는다", () => {
  const first = toggleLike(joinWait(login(emptyState, "테스터"), brunch, 2, 0, NOW), 4);
  // 로그아웃을 거치지 않고 닉네임을 바꿔도 앞사람의 기록은 보관된다.
  const second = toggleLike(login(first, "다른사람"), 1);

  expect(pickRecords(second)).toEqual({ likedIds: [1], waits: [], reservations: [], reviews: [], alarms: [] });
  expect(second.savedUsers.map((entry) => entry.nickname)).toEqual(["테스터"]);

  const back = login(second, "테스터");
  expect(pickRecords(back)).toEqual(pickRecords(first));
  expect(back.savedUsers).toEqual([{ nickname: "다른사람", ...pickRecords(second) }]);
});

test("보관해 둔 기록도 읽을 때 원소마다 검사한다", () => {
  const stored = {
    savedUsers: [null, 3, { nickname: "" }, { likedIds: [1] }, { nickname: "테스터", likedIds: [4, "4"], waits: [null], alarms: "x" }],
  };

  expect(sanitize(stored).savedUsers).toEqual([{ nickname: "테스터", likedIds: [4], waits: [], reservations: [], reviews: [], alarms: [] }]);
});
