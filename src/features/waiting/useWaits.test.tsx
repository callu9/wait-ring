import { act, renderHook, waitFor } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { addRecentSearch, emptyState, login, logout } from "@/features/user/state";
import { reload, update } from "@/features/user/useAppState";
import { stores } from "@/server/stores";
import { joinWait } from "@/server/waits";
import { recordRequests, server, signIn } from "@/test-utils/server";
import { WAITS_PATH } from "./api";
import { useWaits, type MutationResult } from "./useWaits";

const stored = () => JSON.parse(window.localStorage.getItem("waitring:v2") ?? "null") ?? emptyState;
const loginAs = (nickname: string) => {
  signIn(nickname);
  update((state) => login(state, nickname));
};
/** 응답을 붙잡아 두었다가 원할 때 내보낸다. */
function hold() {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  return { release: () => release(), released };
}

beforeEach(() => {
  window.localStorage.clear();
  reload();
});

test("계정이 바뀐 뒤에 온 401 로 새 사용자를 로그아웃시키지 않는다", async () => {
  const { release, released } = hold();
  server.use(http.get(WAITS_PATH, async () => (await released, HttpResponse.json({ error: "만료" }, { status: 401 }))));
  const requests = recordRequests();
  loginAs("가나");
  // 화면이 다시 그려지기 전에 계정이 바뀐 상황을 만든다.
  renderHook(() => useWaits()).unmount();
  await waitFor(() => expect(requests).toHaveLength(1));
  loginAs("다라");

  release();
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));

  expect(stored().user).toEqual({ nickname: "다라" });
});

test("계정이 바뀐 뒤에 온 성공 응답은 버리고 다시 받지 않는다", async () => {
  const { release, released } = hold();
  loginAs("가나");
  joinWait("가나", stores[7], 2, 0);
  const { result } = renderHook(() => useWaits());
  await waitFor(() => expect(result.current.active).not.toBeNull());
  const { id } = result.current.active!;
  server.use(
    http.delete(`${WAITS_PATH}/:id`, async () => (await released, HttpResponse.json({ ...result.current.waits[0], id, status: "canceled" }))),
  );
  let outcome: Promise<MutationResult> | undefined;
  act(() => void (outcome = result.current.cancel(id)));
  act(() => loginAs("다라"));
  await waitFor(() => expect(result.current.status).toBe("ready"));
  const requests = recordRequests();

  release();

  expect(await act(() => outcome!)).toBe("stale");
  expect(result.current.waits).toEqual([]);
  expect(stored().alarms).toEqual([]);
  expect(requests).toEqual([]);
});

test("다른 탭에서 로그아웃하면 앞사람 이름으로 다시 받지 않는다", async () => {
  loginAs("가나");
  joinWait("가나", stores[7], 2, 0);
  const { result } = renderHook(() => useWaits());
  await waitFor(() => expect(result.current.active).not.toBeNull());
  const requests = recordRequests();

  act(() => update(logout));
  act(() => void window.dispatchEvent(new Event("focus")));
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));

  expect(requests).toEqual([]);
  expect(result.current.waits).toEqual([]);
});

test("바꾼 뒤 다시 받는 사이에 계정이 바뀌면 성공으로 알리지 않는다", async () => {
  const { release, released } = hold();
  loginAs("가나");
  joinWait("가나", stores[7], 2, 0);
  const { result } = renderHook(() => useWaits());
  await waitFor(() => expect(result.current.active).not.toBeNull());
  // 아무것도 돌려주지 않으면 기본 핸들러(실제 라우트)가 이어서 답한다.
  server.use(http.get(WAITS_PATH, () => released, { once: true }));
  const requests = recordRequests();
  let outcome: Promise<MutationResult> | undefined;
  act(() => void (outcome = result.current.cancel(result.current.active!.id)));
  await waitFor(() => expect(requests).toContain(WAITS_PATH));
  act(() => loginAs("다라"));

  release();

  expect(await act(() => outcome!)).toBe("stale");
});

// 다른 탭은 저장했지만 이 탭은 storage 이벤트를 아직 처리하지 않은 상태.
const otherTabLogsIn = (nickname: string) => {
  const state = JSON.stringify({ ...emptyState, user: { nickname } });
  window.localStorage.setItem("waitring:v2", state);
  return state;
};

test("다른 탭의 로그인을 아직 반영하지 못했어도, 늦게 온 401 이 그 로그인을 덮어쓰지 않는다", async () => {
  const { release, released } = hold();
  server.use(http.get(WAITS_PATH, async () => (await released, HttpResponse.json({ error: "만료" }, { status: 401 }))));
  const requests = recordRequests();
  loginAs("가나");
  renderHook(() => useWaits());
  await waitFor(() => expect(requests).toHaveLength(1));
  const written = otherTabLogsIn("다라");

  release();
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));

  expect(window.localStorage.getItem("waitring:v2")).toBe(written);
});

test("다른 탭의 로그인을 아직 반영하지 못했어도, 늦게 온 성공 응답을 버린다", async () => {
  const { release, released } = hold();
  loginAs("가나");
  joinWait("가나", stores[7], 2, 0);
  const { result } = renderHook(() => useWaits());
  await waitFor(() => expect(result.current.active).not.toBeNull());
  const wait = result.current.active!;
  server.use(http.delete(`${WAITS_PATH}/:id`, async () => (await released, HttpResponse.json({ ...wait, status: "canceled" }))));
  let outcome: Promise<MutationResult> | undefined;
  act(() => void (outcome = result.current.cancel(wait.id)));
  const written = otherTabLogsIn("다라");
  const requests = recordRequests();

  release();

  expect(await act(() => outcome!)).toBe("stale");
  expect(window.localStorage.getItem("waitring:v2")).toBe(written);
  expect(requests).toEqual([]);
});

test("저장소에 쓸 수 없어도 이 탭의 로그인으로 웨이팅을 받는다", async () => {
  const blocked = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("quota");
  });
  loginAs("가나");
  joinWait("가나", stores[7], 2, 0);
  const { result } = renderHook(() => useWaits());

  await waitFor(() => expect(result.current.active).not.toBeNull());
  blocked.mockRestore();
});

test.each([
  ["", false],
  [" 그 뒤에 또 저장에 실패해도", true],
])("저장에 실패한 탭도 다른 탭이 로그인하면 늦게 온 401 을 버린다.%s", async (_, failsAgain) => {
  const { release, released } = hold();
  server.use(http.get(WAITS_PATH, async () => (await released, HttpResponse.json({ error: "만료" }, { status: 401 }))));
  const requests = recordRequests();
  loginAs("가나");
  renderHook(() => useWaits());
  await waitFor(() => expect(requests).toHaveLength(1));
  const failToSave = (keyword: string) => {
    const blocked = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    act(() => update((state) => addRecentSearch(state, keyword)));
    blocked.mockRestore();
  };
  failToSave("라멘");
  const written = otherTabLogsIn("다라");
  if (failsAgain) failToSave("버거");

  release();
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));

  expect(window.localStorage.getItem("waitring:v2")).toBe(written);
});
