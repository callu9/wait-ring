import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { stores } from "@/server/stores";
import { login } from "@/features/user/state";
import { reload, update } from "@/features/user/useAppState";
import { StoreRow } from "./StoreCard";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }), usePathname: () => "/search" }));

beforeEach(() => {
  window.localStorage.clear();
  reload();
  mockPush.mockClear();
});

test("shows the wait status in words and links to the store", () => {
  render(<StoreRow store={stores[3]} />);

  expect(screen.getByRole("link", { name: /화덕 로쏘/ })).toHaveAttribute("href", "/store/4");
  expect(screen.getByText("대기 3팀 · 약 21분")).toBeInTheDocument();
  expect(screen.getByText("· 예약 가능")).toBeInTheDocument();
});

test("sends a logged-out visitor to login and toggles the like once logged in", async () => {
  const user = userEvent.setup();
  render(<StoreRow store={stores[3]} />);
  const like = screen.getByRole("button", { name: "화덕 로쏘 찜" });

  await user.click(like);
  expect(mockPush).toHaveBeenCalledWith("/login?next=%2Fsearch");
  expect(like).toHaveAttribute("aria-pressed", "false");

  update((state) => login(state, "테스터"));
  await user.click(like);
  expect(like).toHaveAttribute("aria-pressed", "true");
  expect(JSON.parse(window.localStorage.getItem("waitring:v2")!).likedIds).toEqual([4]);
});
