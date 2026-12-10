import userEvent from "@testing-library/user-event";
import { render, screen, waitFor } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import type { ApiError } from "@/features/store/api";
import { SESSION_PATH } from "@/features/waiting/api";
import { server } from "@/test-utils/server";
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

  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/store/8"));
  expect(JSON.parse(window.localStorage.getItem("waitring:v2")!).user).toEqual({ nickname: "맛집탐험가" });
});

test("연결이 끊기거나 서버가 거절하면 알리고, 다시 누르면 로그인한다", async () => {
  const user = userEvent.setup();
  server.use(http.post(SESSION_PATH, () => HttpResponse.error(), { once: true }));
  render(<LoginScreen />);
  await user.type(screen.getByLabelText("닉네임"), "맛집탐험가");
  const submit = () => user.click(screen.getByRole("button", { name: "시작하기" }));

  await submit();
  expect(await screen.findByRole("alert")).toHaveTextContent("로그인하지 못했어요");
  expect(window.localStorage.getItem("waitring:v2")).toBeNull();

  server.use(http.post(SESSION_PATH, () => HttpResponse.json<ApiError>({ error: "서버가 거절했어요" }, { status: 400 }), { once: true }));
  await submit();
  expect(await screen.findByText("서버가 거절했어요")).toBeInTheDocument();

  await submit();
  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/"));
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
