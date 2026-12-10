import { stores } from "@/server/stores";
import { storeRating, waitStatus } from "@/features/store/store";
import { decodeKeyword, filterStores, isSearchable, sortStores } from "./search";

const names = (list: typeof stores) => list.map((store) => store.name);

test("URL 검색어를 디코딩하고 잘못된 인코딩은 원문을 쓴다", () => {
  expect(decodeKeyword("%EC%9D%BC%EC%8B%9D")).toBe("일식");
  expect(decodeKeyword(" %EB%B2%84%EA%B1%B0 ")).toBe("버거");
  expect(decodeKeyword("100%")).toBe("100%");
});

test("주소에서 경로 이동으로 읽히는 검색어는 결과 주소로 쓰지 않는다", () => {
  expect([".", "..", ""].map(isSearchable)).toEqual([false, false, false]);
  expect(["...", "라멘", "a.b"].map(isSearchable)).toEqual([true, true, true]);
});

test("매장명·지역·카테고리·키워드·메뉴명으로 찾는다", () => {
  expect(names(filterStores(stores, "성수"))).toEqual(["오프번 버거 성수점"]);
  expect(names(filterStores(stores, "일식"))).toEqual(["멘야 고요", "스시 온결"]);
  expect(names(filterStores(stores, "오마카세"))).toEqual(["스시 온결"]);
  expect(names(filterStores(stores, "티라미수"))).toEqual(["화덕 로쏘"]);
  expect(filterStores(stores, "없는검색어")).toEqual([]);
});

test("웨이팅·예약 가능 여부로 거른다", () => {
  expect(names(filterStores(stores, "일식", "waiting"))).toEqual(["멘야 고요"]);
  expect(names(filterStores(stores, "일식", "reservation"))).toEqual(["스시 온결"]);
});

test("정렬은 원본을 바꾸지 않고, 대기 짧은 순은 접수 마감 매장을 뒤로 보낸다", () => {
  const original = names(stores);
  const byWait = sortStores(stores, "wait");

  expect(byWait[0].name).toBe("담온 한상");
  expect(byWait.slice(-2).every((store) => !store.waitingOpen)).toBe(true);
  expect(sortStores(stores, "liked")[0].name).toBe("오프번 버거 성수점");
  expect(sortStores(stores, "rating")[0].name).toBe("스시 온결");
  expect(names(stores)).toEqual(original);
});

test("대기 상태 문구와 내 리뷰를 반영한 평점을 계산한다", () => {
  const [burger, , sushi, , hansang, , dimsum] = stores;

  expect(waitStatus(burger)).toEqual({ tone: "open", label: "대기 12팀 · 약 48분" });
  expect(waitStatus(hansang)).toEqual({ tone: "now", label: "바로 입장" });
  expect(waitStatus(sushi)).toEqual({ tone: "closed", label: "예약 전용" });
  expect(waitStatus(dimsum)).toEqual({ tone: "closed", label: "접수 마감" });
  expect(storeRating({ ...burger, rating: 4, reviewCount: 1 }, [2])).toEqual({ count: 2, rating: 3 });
});

test("목업 매장 id 와 이름은 겹치지 않는다", () => {
  expect(new Set(stores.map((store) => store.id)).size).toBe(stores.length);
  expect(new Set(names(stores)).size).toBe(stores.length);
});
