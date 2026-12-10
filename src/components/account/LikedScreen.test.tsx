import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { STORES_PATH, type ApiError } from "@/features/store/api";
import { login, toggleLike } from "@/features/user/state";
import { reload, update } from "@/features/user/useAppState";
import { getStore } from "@/server/stores";
import { recordRequests, server } from "@/test-utils/server";
import { LikedScreen } from "./LikedScreen";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }), usePathname: () => "/liked" }));

beforeEach(() => {
  window.localStorage.clear();
  reload();
});

// 받은 매장은 모듈 안에 남으므로 테스트마다 다른 매장을 찜한다.
test("매장을 받지 못하면 알리고, 다시 시도해 찜한 순서대로 보여 준다", async () => {
  server.use(http.get(STORES_PATH, () => HttpResponse.json<ApiError>({ error: "점검 중" }, { status: 500 }), { once: true }));
  const requests = recordRequests();
  update((state) => toggleLike(toggleLike(login(state, "테스터"), 4), 1));
  render(<LikedScreen />);

  expect(await screen.findByRole("alert")).toHaveTextContent("매장 정보를 불러오지 못했어요");
  expect(screen.queryByText("찜한 매장이 없어요")).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "다시 시도" }));

  const names = (await screen.findAllByRole("heading", { level: 3 })).map((heading) => heading.textContent);
  expect(names).toEqual(["오프번 버거 성수점", "화덕 로쏘"]);
  // 찜한 매장 두 곳을 한 번에 묻는다.
  expect(requests).toEqual(["/api/stores?ids=1,4", "/api/stores?ids=1,4"]);
});

test("응답을 기다리는 동안 불러오는 중이라고 알리고, 빈 목록으로 오해하게 두지 않는다", async () => {
  let respond = () => {};
  const responded = new Promise<void>((resolve) => (respond = resolve));
  // 아무것도 돌려주지 않으면 기본 핸들러(실제 라우트)가 이어서 답한다.
  server.use(http.get(STORES_PATH, () => responded, { once: true }));
  update((state) => toggleLike(login(state, "테스터"), 5));
  render(<LikedScreen />);

  expect(await screen.findByRole("status")).toHaveTextContent("매장 정보를 불러오는 중이에요");
  expect(screen.queryByText("찜한 매장이 없어요")).not.toBeInTheDocument();

  respond();

  expect(await screen.findByRole("heading", { level: 3, name: getStore(5)?.name })).toBeInTheDocument();
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});
