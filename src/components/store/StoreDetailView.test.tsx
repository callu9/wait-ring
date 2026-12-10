import userEvent from "@testing-library/user-event";
import { act, render, screen, within } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { stores } from "@/server/stores";
import { login, sanitize } from "@/features/user/state";
import { reload, update } from "@/features/user/useAppState";
import { STORES_PATH } from "@/features/store/api";
import { WAITS_PATH, type WaitError } from "@/features/waiting/api";
import { joinWait, listWaits } from "@/server/waits";
import { server, signIn, signOut } from "@/test-utils/server";
import StoreDetailView from "./StoreDetailView";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }), usePathname: () => "/store/8" }));

const [, , sushi, , , , dimsum, brunch] = stores;
const stored = () => sanitize(JSON.parse(window.localStorage.getItem("waitring:v2") ?? "null"));

const loginAs = (nickname: string) => {
  signIn(nickname);
  update((state) => login(state, nickname));
};
async function openSheet() {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "웨이팅 등록" }));
  const dialog = within(screen.getByRole("dialog", { name: "웨이팅 등록" }));
  return { user, dialog, submit: () => user.click(dialog.getByRole("button", { name: "2명 웨이팅 등록" })) };
}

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
  loginAs("테스터");
  render(<StoreDetailView store={brunch} />);

  await user.click(screen.getByRole("button", { name: "웨이팅 등록" }));
  const dialog = within(screen.getByRole("dialog", { name: "웨이팅 등록" }));
  await user.click(dialog.getByRole("button", { name: "성인 늘리기" }));
  await user.click(dialog.getByRole("button", { name: "아동 늘리기" }));
  await user.click(dialog.getByRole("button", { name: "4명 웨이팅 등록" }));

  expect(await screen.findByRole("link", { name: "내 순서 보기" })).toHaveAttribute("href", "/my-wait");
  expect(listWaits("테스터")).toMatchObject([{ storeId: 8, adults: 3, children: 1, ahead: 2 }]);
  expect(mockPush).toHaveBeenCalledWith("/my-wait");
  expect(stored().alarms.map((alarm) => alarm.title)).toEqual(["웨이팅이 등록됐어요"]);
});

test("이미 다른 매장에 웨이팅 중이면 어디인지 알려 주고 막는다", async () => {
  loginAs("테스터");
  joinWait("테스터", stores[4], 2, 0);
  render(<StoreDetailView store={brunch} />);
  // 다른 매장의 웨이팅은 버튼에 드러나지 않으므로 응답이 온 뒤에 연다.
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
  const { dialog } = await openSheet();

  expect(await dialog.findByText(`${stores[4].name}에 웨이팅 중이에요. 웨이팅은 한 번에 한 곳만 걸 수 있어요.`)).toBeInTheDocument();
});

test("접수하는 사이 마감되면 마감이라고 알린다", async () => {
  server.use(http.post(WAITS_PATH, () => HttpResponse.json<WaitError>({ error: "마감", code: "closed" }, { status: 409 })));
  loginAs("테스터");
  render(<StoreDetailView store={brunch} />);
  const { dialog, submit } = await openSheet();
  await submit();

  expect(await dialog.findByText("오늘 웨이팅 접수가 마감됐어요.")).toBeInTheDocument();
  expect(mockPush).not.toHaveBeenCalled();
});

test("세션이 끝났으면 로그아웃하고 다시 로그인하라고 알린다", async () => {
  loginAs("테스터");
  render(<StoreDetailView store={brunch} />);
  const { dialog, submit } = await openSheet();
  signOut();
  await submit();

  expect(await dialog.findByRole("link", { name: "로그인" })).toHaveAttribute("href", "/login?next=%2Fstore%2F8");
  expect(stored().user).toBeNull();
  expect(mockPush).not.toHaveBeenCalled();
});

test("연결이 끊기면 알리고, 다시 누르면 접수한다", async () => {
  server.use(http.post(WAITS_PATH, () => HttpResponse.error(), { once: true }));
  loginAs("테스터");
  render(<StoreDetailView store={brunch} />);
  const { dialog, submit } = await openSheet();
  await submit();

  expect(await dialog.findByRole("alert")).toHaveTextContent("웨이팅을 등록하지 못했어요");
  await submit();

  expect(await screen.findByRole("link", { name: "내 순서 보기" })).toBeInTheDocument();
  expect(listWaits("테스터")).toHaveLength(1);
});

test("보내는 동안에는 버튼을 막아 한 번만 접수한다", async () => {
  let respond = () => {};
  const responded = new Promise<void>((resolve) => (respond = resolve));
  server.use(http.post(WAITS_PATH, () => responded, { once: true }));
  loginAs("테스터");
  const posts: string[] = [];
  server.events.on("request:start", ({ request }) => {
    if (request.method === "POST") posts.push(new URL(request.url).pathname);
  });
  render(<StoreDetailView store={brunch} />);
  const { user, dialog, submit } = await openSheet();
  await submit();

  const pending = dialog.getByRole("button", { name: "등록하는 중이에요" });
  expect(pending).toBeDisabled();
  await user.click(pending);
  respond();

  expect(await screen.findByRole("link", { name: "내 순서 보기" })).toBeInTheDocument();
  expect(listWaits("테스터")).toHaveLength(1);
  expect(posts).toEqual([WAITS_PATH]);
});

test("서버가 그려 준 대기 팀 수가 낡았으면 다시 받은 값으로 보여 준다", async () => {
  server.use(http.get(STORES_PATH, () => HttpResponse.json([{ ...brunch, waitingTeams: brunch.waitingTeams + 1 }])));
  loginAs("테스터");
  render(<StoreDetailView store={brunch} />);

  expect(await screen.findByText("현재 3팀 대기 중")).toBeInTheDocument();
  expect(screen.getByText("예상 대기 약 15분")).toBeInTheDocument();
  const { dialog } = await openSheet();
  expect(dialog.getByText("내 앞 3팀")).toBeInTheDocument();
});
