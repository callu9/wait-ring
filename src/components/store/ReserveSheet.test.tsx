import userEvent from "@testing-library/user-event";
import { act, render, screen } from "@testing-library/react";
import { stores } from "@/server/stores";
import { login } from "@/features/user/state";
import { reload, update } from "@/features/user/useAppState";
import { ReserveSheet } from "./ReserveSheet";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));

const pizza = stores[3]; // 예약 시간에 19:00 이 있다
// 검증을 거치지 않은 저장값을 그대로 읽어, 저장 자체가 일어났는지 본다.
const stored = () => JSON.parse(window.localStorage.getItem("waitring:v2")!);
const at = (hour: number, minute: number) => new Date(2026, 11, 10, hour, minute).getTime();

beforeEach(() => {
  window.localStorage.clear();
  reload();
  mockPush.mockClear();
});

afterEach(() => jest.restoreAllMocks());

test("books the chosen slot and moves to my reservations", async () => {
  const clock = jest.spyOn(Date, "now").mockReturnValue(at(18, 50));
  update((state) => login(state, "테스터"));
  render(<ReserveSheet onClose={jest.fn()} store={pizza} />);

  expect(screen.getByRole("button", { name: "17:30" })).toBeDisabled();
  await userEvent.click(screen.getByRole("button", { name: "19:00" }));
  clock.mockReturnValue(at(18, 55));
  await userEvent.click(screen.getByRole("button", { name: /19:00 · 2명 예약/ }));

  expect(stored().reservations).toMatchObject([{ storeId: pizza.id, time: "19:00", people: 2, status: "booked" }]);
  expect(mockPush).toHaveBeenCalledWith("/my-wait/reserve");
});

test("says why and stays put when the slot passed while the sheet was open", async () => {
  const clock = jest.spyOn(Date, "now").mockReturnValue(at(18, 50));
  update((state) => login(state, "테스터"));
  render(<ReserveSheet onClose={jest.fn()} store={pizza} />);

  await userEvent.click(screen.getByRole("button", { name: "19:00" }));
  clock.mockReturnValue(at(19, 5));
  await userEvent.click(screen.getByRole("button", { name: /19:00 · 2명 예약/ }));

  expect(screen.getByText("이미 지난 시간이에요.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "19:00" })).toBeDisabled();
  expect(stored().reservations).toEqual([]);
  expect(mockPush).not.toHaveBeenCalled();
});

test("blocks the booking when the visitor was logged out in another tab", async () => {
  update((state) => login(state, "테스터"));
  render(<ReserveSheet onClose={jest.fn()} store={pizza} />);
  await userEvent.click(screen.getByRole("button", { name: /^내일/ }));
  await userEvent.click(screen.getByRole("button", { name: "19:00" }));

  window.localStorage.removeItem("waitring:v2");
  act(() => reload());

  expect(screen.getByText("로그아웃됐어요. 다시 로그인한 뒤 예약해 주세요.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /19:00 · 2명 예약/ })).toBeDisabled();
});
