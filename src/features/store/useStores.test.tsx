import userEvent from "@testing-library/user-event";
import { render, screen, waitFor } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { getStore } from "@/server/stores";
import { recordRequests, server } from "@/test-utils/server";
import { MAX_STORE_IDS, STORES_PATH } from "./api";
import { useStores } from "./useStores";

// 받은 매장은 모듈 안에 남으므로 테스트마다 다른 매장 번호를 쓴다.
function Probe({ ids, label }: { ids: number[]; label: string }) {
  const { retry, status, stores } = useStores(ids);
  return (
    <>
      <p data-testid={label}>{`${status}:${[...stores.values()].map((store) => store.id).join(",")}`}</p>
      <p data-testid={`${label}-teams`}>{[...stores.values()].map((store) => store.waitingTeams).join(",")}</p>
      <button onClick={retry}>retry {label}</button>
    </>
  );
}

test("같은 매장을 동시에 묻는 화면 둘은 요청 하나를 함께 기다린다", async () => {
  const requests = recordRequests();
  render(
    <>
      <Probe ids={[2]} label="a" />
      <Probe ids={[2]} label="b" />
    </>,
  );

  expect(screen.getByTestId("a")).toHaveTextContent("loading:");
  expect(await screen.findByText("ready:2", { selector: "[data-testid=b]" })).toBeInTheDocument();
  expect(screen.getByTestId("a")).toHaveTextContent("ready:2");
  expect(requests).toEqual(["/api/stores?ids=2"]);
});

test("목록이 늘면 아직 받지 않은 매장만 묻고, 받은 매장은 기다리지 않는다", async () => {
  const requests = recordRequests();
  const { rerender } = render(<Probe ids={[3]} label="p" />);
  await screen.findByText("ready:3");

  rerender(<Probe ids={[5, 3]} label="p" />);
  expect(await screen.findByText("ready:5,3")).toBeInTheDocument();
  rerender(<Probe ids={[3]} label="p" />);

  expect(screen.getByTestId("p")).toHaveTextContent("ready:3");
  expect(requests).toEqual(["/api/stores?ids=3", "/api/stores?ids=5"]);
});

test("서버에 없는 매장은 빠진 채로 끝나고, 같은 화면에서는 다시 묻지 않는다", async () => {
  const requests = recordRequests();
  const { rerender } = render(<Probe ids={[6, 998]} label="p" />);

  expect(await screen.findByText("ready:6")).toBeInTheDocument();
  rerender(<Probe ids={[998]} label="p" />);

  expect(screen.getByTestId("p")).toHaveTextContent("ready:");
  expect(requests).toEqual(["/api/stores?ids=6,998"]);
});

test("서버가 한 번에 받는 수보다 많으면 나눠서 묻는다", async () => {
  const requests = recordRequests();
  const ids = Array.from({ length: MAX_STORE_IDS + 1 }, (_, index) => 101 + index);
  render(<Probe ids={ids} label="p" />);

  // 실제 라우트가 답하므로, 한도를 넘겨 보냈다면 400 으로 오류가 된다.
  expect(await screen.findByText("ready:")).toBeInTheDocument();
  expect(requests.map((request) => new URLSearchParams(request.split("?")[1]).get("ids")?.split(",").length)).toEqual([MAX_STORE_IDS, 1]);
});

test("연결이 끊겨도 오류로 알리고, 다시 시도하면 받아 온다", async () => {
  server.use(http.get(STORES_PATH, () => HttpResponse.error(), { once: true }));
  render(<Probe ids={[7]} label="p" />);

  expect(await screen.findByText("error:")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "retry p" }));

  expect(await screen.findByText("ready:7")).toBeInTheDocument();
});

test("받아 둔 매장은 바로 보여 주고, 화면을 새로 열면 뒤에서 다시 받아 바꾼다", async () => {
  const first = render(<Probe ids={[8]} label="p" />);
  await screen.findByText("ready:8");
  first.unmount();
  server.use(http.get(STORES_PATH, () => HttpResponse.json([{ ...getStore(8), waitingTeams: 7 }]), { once: true }));

  render(<Probe ids={[8]} label="p" />);

  expect(screen.getByTestId("p")).toHaveTextContent("ready:8");
  expect(screen.getByTestId("p-teams")).toHaveTextContent("2");
  await waitFor(() => expect(screen.getByTestId("p-teams")).toHaveTextContent("7"));
});
