import userEvent from "@testing-library/user-event";
import { act, render, screen, within } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { getStore, stores } from "@/server/stores";
import { dateKey, login, reserve, sanitize } from "@/features/user/state";
import { reload, update } from "@/features/user/useAppState";
import { WAITS_PATH, type Wait } from "@/features/waiting/api";
import { POLL_MS, shouldPoll } from "@/features/waiting/useWaits";
import { advanceQueue, enterWait, joinWait, listWaits, resetWaits } from "@/server/waits";
import { server, signIn } from "@/test-utils/server";
import { HistoryScreen } from "./HistoryScreen";
import { MyWaitScreen } from "./MyWaitScreen";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }), usePathname: () => "/my-wait" }));

const brunch = stores[7];
const stored = () => sanitize(JSON.parse(window.localStorage.getItem("waitring:v2") ?? "null"));

const loginAs = (nickname: string) => {
  signIn(nickname);
  update((state) => login(state, nickname));
};
/** 화면 밖에서 서버에 웨이팅을 만들어 둔다. */
const queued = (store = brunch) => {
  loginAs("테스터");
  joinWait("테스터", store, 2, 0);
};
const alarmTitles = () => stored().alarms.map((alarm) => alarm.title);

beforeEach(() => {
  window.localStorage.clear();
  reload();
  mockPush.mockClear();
});

test("asks a logged-out visitor to log in", () => {
  render(<MyWaitScreen />);

  expect(screen.getByRole("link", { name: "로그인하고 시작하기" })).toHaveAttribute("href", "/login?next=%2Fmy-wait");
});

test("walks a ticket from waiting to called to entered, then takes a review", async () => {
  const user = userEvent.setup();
  queued();
  const { unmount } = render(<MyWaitScreen />);

  // 매장 정보를 /api/stores 에서 받은 뒤에 번호표가 나온다.
  expect(await screen.findByRole("link", { name: brunch.name })).toHaveAttribute("href", "/store/8");
  expect(screen.getByRole("status")).toHaveTextContent("내 앞 2팀, 약 10분 남았어요.");
  await user.click(screen.getByRole("button", { name: "앞 팀 입장시키기" }));
  expect(await screen.findByText("내 앞 1팀, 약 5분 남았어요.")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "앞 팀 입장시키기" }));
  expect(await screen.findByText("입장 차례예요. 매장으로 와 주세요.")).toBeInTheDocument();
  expect(alarmTitles()).toEqual(["입장 차례예요"]);
  expect(screen.queryByRole("button", { name: "앞 팀 입장시키기" })).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "입장 완료" }));
  expect(await screen.findByText("진행 중인 웨이팅이 없어요")).toBeInTheDocument();
  expect(mockPush).toHaveBeenCalledWith("/etc/my-wait");
  unmount();

  render(<HistoryScreen />);
  expect(await screen.findByText("방문 완료")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "리뷰 쓰기" }));
  const dialog = within(screen.getByRole("dialog", { name: "리뷰 쓰기" }));
  await user.click(dialog.getByRole("button", { name: "리뷰 등록" }));
  expect(dialog.getByRole("alert")).toHaveTextContent("별점을 선택해 주세요.");
  await user.click(dialog.getByRole("radio", { name: "5점" }));
  await user.type(dialog.getByLabelText("내용"), "팬케이크가 폭신하고 맛있었어요.");
  await user.click(dialog.getByRole("button", { name: "리뷰 등록" }));

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByText("리뷰 작성 완료")).toBeInTheDocument();
  expect(stored().reviews[0]).toMatchObject({ storeId: 8, rating: 5 });
});

test("cancels a wait only after confirmation", async () => {
  const user = userEvent.setup();
  queued();
  render(<MyWaitScreen />);

  await user.click(await screen.findByRole("button", { name: "웨이팅 취소" }));
  const dialog = within(screen.getByRole("dialog", { name: "웨이팅을 취소할까요?" }));
  await user.click(dialog.getByRole("button", { name: "계속 기다리기" }));
  expect(listWaits("테스터")[0].status).toBe("waiting");

  await user.click(screen.getByRole("button", { name: "웨이팅 취소" }));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "웨이팅 취소" }));
  expect(await screen.findByText("진행 중인 웨이팅이 없어요")).toBeInTheDocument();
  expect(listWaits("테스터")[0].status).toBe("canceled");
  expect(alarmTitles()).toEqual(["웨이팅을 취소했어요"]);
});

test("takes a reservation whose time passed off the list instead of cancelling it", async () => {
  const at = (hour: number, minute: number) => new Date(2026, 11, 10, hour, minute).getTime();
  const clock = jest.spyOn(Date, "now").mockReturnValue(at(18, 50));
  loginAs("테스터");
  update((state) => reserve(state, stores[3], dateKey(new Date(at(18, 50))), "19:00", 2, at(18, 50)));
  render(<MyWaitScreen initialTab="reserve" />);

  await userEvent.click(await screen.findByRole("button", { name: "예약 취소" }));
  clock.mockReturnValue(at(19, 5));
  await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "예약 취소" }));

  expect(screen.getByText("예약 시간이 지나서 취소할 수 없어요. 지난 예약 내역에서 볼 수 있어요.")).toBeInTheDocument();
  expect(screen.getByText("다가오는 예약이 없어요")).toBeInTheDocument();
  expect(stored().reservations).toMatchObject([{ time: "19:00", status: "booked" }]);
  clock.mockRestore();
});

test("lets a visitor cancel a wait whose store is no longer listed", async () => {
  const user = userEvent.setup();
  const gone = { ...brunch, id: 999, name: "없어진 가게" };
  queued(gone);
  render(<MyWaitScreen />);

  expect(await screen.findByRole("heading", { name: "없어진 가게 정보를 찾을 수 없어요" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "웨이팅 취소" }));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "웨이팅 취소" }));

  expect(await screen.findByText("진행 중인 웨이팅이 없어요")).toBeInTheDocument();
  expect(listWaits("테스터")[0].status).toBe("canceled");
  expect(alarmTitles()).toEqual(["웨이팅을 취소했어요"]);
});

test("keeps an upcoming reservation whose store is no longer listed visible and cancellable", async () => {
  const user = userEvent.setup();
  const gone = { ...stores[3], id: 998, name: "문 닫은 식당" };
  const now = Date.now();
  loginAs("테스터");
  update((state) => reserve(state, gone, dateKey(new Date(now + 24 * 60 * 60 * 1000)), "19:00", 2, now));
  render(<MyWaitScreen initialTab="reserve" />);

  expect(await screen.findByText("문 닫은 식당")).toBeInTheDocument();
  expect(screen.getByText("매장 정보를 찾을 수 없어요")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "예약 취소" }));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "예약 취소" }));

  expect(stored().reservations[0].status).toBe("canceled");
  expect(screen.getByText("다가오는 예약이 없어요")).toBeInTheDocument();
});

test("요청이 닿지 않으면 알리고, 다시 누르면 처리한다", async () => {
  const user = userEvent.setup();
  server.use(http.delete(`${WAITS_PATH}/:id`, () => HttpResponse.error(), { once: true }));
  queued();
  render(<MyWaitScreen />);

  const cancel = async () => {
    await user.click(await screen.findByRole("button", { name: "웨이팅 취소" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "웨이팅 취소" }));
  };
  await cancel();
  expect(await screen.findByRole("alert")).toHaveTextContent("요청을 처리하지 못했어요");

  await cancel();
  expect(await screen.findByText("진행 중인 웨이팅이 없어요")).toBeInTheDocument();
});

test("다른 곳에서 이미 끝난 웨이팅을 취소하면 오류 없이 새 상태를 보여 준다", async () => {
  const user = userEvent.setup();
  queued();
  render(<MyWaitScreen />);
  await user.click(await screen.findByRole("button", { name: "웨이팅 취소" }));
  advanceQueue(getStore(8)!);
  advanceQueue(getStore(8)!);
  advanceQueue(getStore(8)!);

  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "웨이팅 취소" }));

  expect(await screen.findByText("진행 중인 웨이팅이 없어요")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("창에 돌아오거나 주기가 되면 다시 받고, 호출은 한 번만 알린다", async () => {
  jest.useFakeTimers({ advanceTimers: true });
  queued();
  render(<MyWaitScreen />);
  expect(await screen.findByText("내 앞 2팀, 약 10분 남았어요.")).toBeInTheDocument();

  advanceQueue(getStore(8)!);
  act(() => void window.dispatchEvent(new Event("focus")));
  expect(await screen.findByText("내 앞 1팀, 약 5분 남았어요.")).toBeInTheDocument();

  advanceQueue(getStore(8)!);
  await act(() => jest.advanceTimersByTimeAsync(POLL_MS));
  expect(await screen.findByText("입장 차례예요. 매장으로 와 주세요.")).toBeInTheDocument();
  await act(() => jest.advanceTimersByTimeAsync(POLL_MS));
  expect(alarmTitles()).toEqual(["입장 차례예요"]);
  jest.useRealTimers();
});

test("진행 중인 웨이팅이 있고 화면이 보일 때만 주기적으로 받는다", () => {
  const waiting = { status: "waiting" } as Wait;

  expect(shouldPoll([waiting], "visible")).toBe(true);
  expect(shouldPoll([waiting], "hidden")).toBe(false);
  expect(shouldPoll([{ ...waiting, status: "done" }], "visible")).toBe(false);
  expect(shouldPoll(null, "visible")).toBe(false);
});

test("세션이 없으면 이 브라우저에서도 로그아웃한다", async () => {
  update((state) => login(state, "테스터"));
  render(<MyWaitScreen />);

  expect(await screen.findByRole("link", { name: "로그인하고 시작하기" })).toBeInTheDocument();
  expect(stored().user).toBeNull();
});

/** 8번 매장에서 입장까지 마친 방문의 리뷰 시트를 연다. */
async function openReviewSheet() {
  const user = userEvent.setup();
  loginAs("테스터");
  const joined = joinWait("테스터", stores[4], 2, 0);
  if ("ok" in joined) enterWait("테스터", joined.ok.id);
  render(<HistoryScreen />);
  await user.click(await screen.findByRole("button", { name: "리뷰 쓰기" }));
  const dialog = within(screen.getByRole("dialog", { name: "리뷰 쓰기" }));
  await user.click(dialog.getByRole("radio", { name: "5점" }));
  await user.type(dialog.getByLabelText("내용"), "팬케이크가 폭신하고 맛있었어요.");
  return { user, dialog };
}

test("계정이 바뀌면 앞사람의 리뷰 시트를 닫는다", async () => {
  await openReviewSheet();

  act(() => loginAs("다른사람"));

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("등록하는 때에 내 목록에 없는 방문에는 리뷰를 남기지 않는다", async () => {
  const { user, dialog } = await openReviewSheet();
  resetWaits();
  act(() => void window.dispatchEvent(new Event("focus")));
  await screen.findByText("지난 웨이팅이 없어요");

  await user.click(dialog.getByRole("button", { name: "리뷰 등록" }));

  expect(stored().reviews).toEqual([]);
});
