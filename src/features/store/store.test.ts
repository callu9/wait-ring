import { getStoreDetail } from "./store";

test("returns a store detail record for a known store id", () => {
  expect(getStoreDetail(1)).toMatchObject({
    id: 1,
    name: "고든램지버거",
    waitingFlag: true,
  });
});

test("returns null when a store id is not in the mock data", () => {
  expect(getStoreDetail(999)).toBeNull();
});
