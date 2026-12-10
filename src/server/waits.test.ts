/** @jest-environment node */
import { getStore, getStores, stores } from "@/server/stores";
import { advanceQueue, cancelWait, enterWait, joinWait, listWaits, type Result } from "./waits";

const brunch = stores[7]; // 대기 2팀, 오늘 64팀 입장
const hansang = stores[4]; // 대기 0팀
const ok = <T>(result: Result<T>) => {
  if ("error" in result) throw new Error(result.error);
  return result.ok;
};
const join = (owner: string, store = brunch) => ok(joinWait(owner, store, 2, 0));

test("대기번호는 취소·입장 뒤에도 줄지 않고, 앞 팀이 취소하면 앞 팀 수가 준다", () => {
  const a = join("가나");
  const b = join("다라");
  expect([a.number, a.ahead, b.number, b.ahead]).toEqual([67, 2, 68, 3]);
  expect(getStore(8)?.waitingTeams).toBe(4);

  ok(cancelWait("가나", a.id));

  expect(listWaits("다라")[0]).toMatchObject({ ahead: 2, initialAhead: 3, status: "waiting" });
  expect(join("가나").number).toBe(69);
  expect(getStores([8])[0].waitingTeams).toBe(4);
});

test("기다리는 팀이 없으면 바로 호출되고, 입장 뒤의 번호도 이어진다", () => {
  const first = join("가나", hansang);
  expect(first).toMatchObject({ ahead: 0, status: "called", number: 54 });

  expect(ok(enterWait("가나", first.id))).toMatchObject({ status: "done", endedAt: expect.any(Number) });
  expect(join("가나", hansang).number).toBe(55);
  expect(listWaits("가나").map((wait) => wait.status)).toEqual(["called", "done"]);
});

test("진행은 다른 손님부터 들이고, 그다음 맨 앞 실제 웨이팅을 입장 완료로 바꾼다", () => {
  const wait = join("가나");

  expect(ok(advanceQueue(brunch))).toEqual({ waitingTeams: 2 });
  expect(listWaits("가나")[0]).toMatchObject({ ahead: 1, status: "waiting" });
  expect(enterWait("가나", wait.id)).toEqual({ error: "not-called" });
  ok(advanceQueue(brunch));
  expect(listWaits("가나")[0]).toMatchObject({ ahead: 0, status: "called" });
  expect(ok(advanceQueue(brunch))).toEqual({ waitingTeams: 0 });
  expect(listWaits("가나")[0].status).toBe("done");
  expect(advanceQueue(brunch)).toEqual({ error: "queue-empty" });
  expect(cancelWait("가나", wait.id)).toEqual({ error: "ended" });
});
