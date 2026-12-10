import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { reload } from "@/features/user/useAppState";
import { safeNext } from "./LoginRequired";
import { LoginScreen } from "./LoginScreen";

const mockReplace = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ replace: mockReplace, push: jest.fn(), back: jest.fn() }) }));

beforeEach(() => {
  window.localStorage.clear();
  reload();
  mockReplace.mockClear();
  window.history.replaceState(null, "", "/login");
});

test("rejects a nickname that is too short and explains why", async () => {
  const user = userEvent.setup();
  render(<LoginScreen />);

  await user.type(screen.getByLabelText("닉네임"), "가");
  await user.click(screen.getByRole("button", { name: "시작하기" }));

  expect(screen.getByRole("alert")).toHaveTextContent("닉네임은 2~10자로 입력해 주세요.");
  expect(mockReplace).not.toHaveBeenCalled();
  expect(window.localStorage.getItem("waitring:v2")).toBeNull();
});

test("logs in and returns to the screen that asked for login", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "/login?next=%2Fstore%2F8");
  render(<LoginScreen />);

  await user.type(screen.getByLabelText("닉네임"), "맛집탐험가");
  await user.click(screen.getByRole("button", { name: "시작하기" }));

  expect(JSON.parse(window.localStorage.getItem("waitring:v2")!).user).toEqual({ nickname: "맛집탐험가" });
  expect(mockReplace).toHaveBeenCalledWith("/store/8");
});

test("only returns to paths inside the app", () => {
  expect(safeNext("/my-wait/reserve")).toBe("/my-wait/reserve");
  expect(safeNext(null)).toBe("/");
  expect(safeNext("https://example.com")).toBe("/");
  expect(safeNext("//example.com")).toBe("/");
  expect(safeNext("/\\example.com")).toBe("/");
  // 브라우저는 URL 안의 탭과 개행을 지우고 읽는다. "/\t/example.com" 은 "//example.com" 이 된다.
  expect(safeNext("/\t/example.com")).toBe("/");
  expect(safeNext("/\n/example.com")).toBe("/");
  // 점 경로를 정리한 결과가 "//example.com" 이 되는 입력도 막는다.
  expect(safeNext("/.//example.com")).toBe("/");
  expect(safeNext("/a/..//example.com")).toBe("/");
  expect(safeNext("/%2e//example.com")).toBe("/");
  expect(safeNext("/./\\example.com")).toBe("/");
  expect(safeNext("/store/8?tab=menu#reviews")).toBe("/store/8?tab=menu#reviews");
});
