import userEvent from "@testing-library/user-event";
import { render, screen, within } from "@testing-library/react";
import { stores } from "@/server/stores";
import { dateKey, joinWait, login, reserve, sanitize } from "@/features/user/state";
import { reload, update } from "@/features/user/useAppState";
import { serveStoresApi } from "@/test-utils/storesApi";
import { HistoryScreen } from "./HistoryScreen";
import { MyWaitScreen } from "./MyWaitScreen";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }), usePathname: () => "/my-wait" }));

const brunch = stores[7];
const stored = () => sanitize(JSON.parse(window.localStorage.getItem("waitring:v2") ?? "null"));

beforeEach(() => {
  window.localStorage.clear();
  reload();
  mockPush.mockClear();
  serveStoresApi();
});

test("asks a logged-out visitor to log in", () => {
  render(<MyWaitScreen />);

  expect(screen.getByRole("link", { name: "로그인하고 시작하기" })).toHaveAttribute("href", "/login?next=%2Fmy-wait");
});

test("walks a ticket from waiting to called to entered, then takes a review", async () => {
  const user = userEvent.setup();
  update((state) => joinWait(login(state, "테스터"), brunch, 2, 0, Date.now()));
  const { unmount } = render(<MyWaitScreen />);

  // 매장 정보를 /api/stores 에서 받은 뒤에 번호표가 나온다.
  expect(await screen.findByRole("link", { name: brunch.name })).toHaveAttribute("href", "/store/8");
  expect(screen.getByRole("status")).toHaveTextContent("내 앞 2팀, 약 10분 남았어요.");
  await user.click(screen.getByRole("button", { name: "앞 팀 입장시키기" }));
  expect(screen.getByRole("status")).toHaveTextContent("내 앞 1팀, 약 5분 남았어요.");
  await user.click(screen.getByRole("button", { name: "앞 팀 입장시키기" }));
  expect(screen.getByRole("status")).toHaveTextContent("입장 차례예요.");
  expect(screen.queryByRole("button", { name: "앞 팀 입장시키기" })).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "입장 완료" }));
  expect(mockPush).toHaveBeenCalledWith("/etc/my-wait");
  expect(screen.getByText("진행 중인 웨이팅이 없어요")).toBeInTheDocument();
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
  update((state) => joinWait(login(state, "테스터"), brunch, 2, 0, Date.now()));
  render(<MyWaitScreen />);

  await user.click(await screen.findByRole("button", { name: "웨이팅 취소" }));
  const dialog = within(screen.getByRole("dialog", { name: "웨이팅을 취소할까요?" }));
  await user.click(dialog.getByRole("button", { name: "계속 기다리기" }));
  expect(stored().waits[0].status).toBe("waiting");

  await user.click(screen.getByRole("button", { name: "웨이팅 취소" }));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "웨이팅 취소" }));
  expect(stored().waits[0].status).toBe("canceled");
  expect(screen.getByText("진행 중인 웨이팅이 없어요")).toBeInTheDocument();
});

test("takes a reservation whose time passed off the list instead of cancelling it", async () => {
  const at = (hour: number, minute: number) => new Date(2026, 11, 10, hour, minute).getTime();
  const clock = jest.spyOn(Date, "now").mockReturnValue(at(18, 50));
  update((state) => reserve(login(state, "테스터"), stores[3], dateKey(new Date(at(18, 50))), "19:00", 2, at(18, 50)));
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
  update((state) => joinWait(login(state, "테스터"), gone, 2, 0, Date.now()));
  render(<MyWaitScreen />);

  expect(await screen.findByRole("heading", { name: "없어진 가게 정보를 찾을 수 없어요" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "웨이팅 취소" }));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "웨이팅 취소" }));

  expect(stored().waits[0].status).toBe("canceled");
  expect(screen.getByText("진행 중인 웨이팅이 없어요")).toBeInTheDocument();
});

test("keeps an upcoming reservation whose store is no longer listed visible and cancellable", async () => {
  const user = userEvent.setup();
  const gone = { ...stores[3], id: 998, name: "문 닫은 식당" };
  const now = Date.now();
  update((state) => reserve(login(state, "테스터"), gone, dateKey(new Date(now + 24 * 60 * 60 * 1000)), "19:00", 2, now));
  render(<MyWaitScreen initialTab="reserve" />);

  expect(await screen.findByText("문 닫은 식당")).toBeInTheDocument();
  expect(screen.getByText("매장 정보를 찾을 수 없어요")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "예약 취소" }));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "예약 취소" }));

  expect(stored().reservations[0].status).toBe("canceled");
  expect(screen.getByText("다가오는 예약이 없어요")).toBeInTheDocument();
});
