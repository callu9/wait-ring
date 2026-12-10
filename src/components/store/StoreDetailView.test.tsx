import userEvent from "@testing-library/user-event";
import { render, screen, within } from "@testing-library/react";
import { stores } from "@/server/stores";
import { activeWait, login, sanitize } from "@/features/user/state";
import { reload, update } from "@/features/user/useAppState";
import StoreDetailView from "./StoreDetailView";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }), usePathname: () => "/store/8" }));

const [, , sushi, , , , dimsum, brunch] = stores;
const stored = () => sanitize(JSON.parse(window.localStorage.getItem("waitring:v2") ?? "null"));

beforeEach(() => {
  window.localStorage.clear();
  reload();
  mockPush.mockClear();
});

test("explains why an action is unavailable next to the disabled buttons", () => {
  const { unmount } = render(<StoreDetailView store={dimsum} />);
  expect(screen.getByText("오늘은 웨이팅과 예약 접수가 모두 마감됐어요.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "웨이팅 마감" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "예약 불가" })).toBeDisabled();
  unmount();

  render(<StoreDetailView store={sushi} />);
  expect(screen.getByText("이 매장은 예약으로만 방문할 수 있어요.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "예약하기" })).toBeEnabled();
});

test("asks a logged-out visitor to log in and come back to the store", async () => {
  render(<StoreDetailView store={brunch} />);

  await userEvent.click(screen.getByRole("button", { name: "웨이팅 등록" }));

  expect(mockPush).toHaveBeenCalledWith("/login?next=%2Fstore%2F8");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("registers a wait with the chosen party and moves to the ticket", async () => {
  const user = userEvent.setup();
  update((state) => login(state, "테스터"));
  render(<StoreDetailView store={brunch} />);

  await user.click(screen.getByRole("button", { name: "웨이팅 등록" }));
  const dialog = within(screen.getByRole("dialog", { name: "웨이팅 등록" }));
  await user.click(dialog.getByRole("button", { name: "성인 늘리기" }));
  await user.click(dialog.getByRole("button", { name: "아동 늘리기" }));
  await user.click(dialog.getByRole("button", { name: "4명 웨이팅 등록" }));

  expect(activeWait(stored())).toMatchObject({ storeId: 8, adults: 3, children: 1, ahead: 2 });
  expect(mockPush).toHaveBeenCalledWith("/my-wait");
  expect(screen.getByRole("link", { name: "내 순서 보기" })).toHaveAttribute("href", "/my-wait");
});
