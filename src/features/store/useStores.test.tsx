import { render, screen } from "@testing-library/react";
import { serveStoresApi } from "@/test-utils/storesApi";
import { useStores } from "./useStores";

// 받은 매장은 모듈 안에 남으므로 테스트마다 다른 매장 번호를 쓴다.
function Probe({ ids, label }: { ids: number[]; label: string }) {
  const { status, stores } = useStores(ids);
  return <p data-testid={label}>{`${status}:${[...stores.values()].map((store) => store.id).join(",")}`}</p>;
}

test("같은 매장을 동시에 묻는 화면 둘은 요청 하나를 함께 기다린다", async () => {
  const requests = serveStoresApi();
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
  const requests = serveStoresApi();
  const { rerender } = render(<Probe ids={[3]} label="p" />);
  await screen.findByText("ready:3");

  rerender(<Probe ids={[5, 3]} label="p" />);
  expect(await screen.findByText("ready:5,3")).toBeInTheDocument();
  rerender(<Probe ids={[3]} label="p" />);

  expect(screen.getByTestId("p")).toHaveTextContent("ready:3");
  expect(requests).toEqual(["/api/stores?ids=3", "/api/stores?ids=5"]);
});

test("서버에 없는 매장은 빠진 채로 끝나고 다시 묻지 않는다", async () => {
  const requests = serveStoresApi();
  const { rerender } = render(<Probe ids={[6, 998]} label="p" />);

  expect(await screen.findByText("ready:6")).toBeInTheDocument();
  rerender(<Probe ids={[998]} label="p" />);

  expect(screen.getByTestId("p")).toHaveTextContent("ready:");
  expect(requests).toEqual(["/api/stores?ids=6,998"]);
});
