import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { login, toggleLike } from "@/features/user/state";
import { reload, update } from "@/features/user/useAppState";
import { serveStoresApi } from "@/test-utils/storesApi";
import { LikedScreen } from "./LikedScreen";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }), usePathname: () => "/liked" }));

beforeEach(() => {
  window.localStorage.clear();
  reload();
});

test("매장을 받지 못하면 알리고, 다시 시도해 찜한 순서대로 보여 준다", async () => {
  let down = true;
  const requests = serveStoresApi(() => down);
  update((state) => toggleLike(toggleLike(login(state, "테스터"), 4), 1));
  render(<LikedScreen />);

  expect(await screen.findByRole("alert")).toHaveTextContent("매장 정보를 불러오지 못했어요");
  expect(screen.queryByText("찜한 매장이 없어요")).not.toBeInTheDocument();

  down = false;
  await userEvent.click(screen.getByRole("button", { name: "다시 시도" }));

  const names = (await screen.findAllByRole("heading", { level: 3 })).map((heading) => heading.textContent);
  expect(names).toEqual(["오프번 버거 성수점", "화덕 로쏘"]);
  // 찜한 매장 두 곳을 한 번에 묻는다.
  expect(requests).toEqual(["/api/stores?ids=1,4", "/api/stores?ids=1,4"]);
});
