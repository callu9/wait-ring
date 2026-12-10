/** @jest-environment node */
import { MAX_STORE_IDS, STORES_PATH } from "@/features/store/api";
import { GET } from "./route";

const get = (query: string) => GET(new Request(`http://localhost${STORES_PATH}${query}`));

test("요청한 매장 중 있는 것만 목록 순서대로 돌려준다", async () => {
  const response = get("?ids=8,4,999");

  expect(response.status).toBe(200);
  expect((await response.json()).map((store: { id: number }) => store.id)).toEqual([4, 8]);
});

test("매장 번호가 아니거나 너무 많으면 400 으로 거절한다", () => {
  const tooMany = Array.from({ length: MAX_STORE_IDS + 1 }, (_, index) => index + 1).join(",");

  for (const query of ["", "?ids=", "?ids=abc", "?ids=1,,2", "?ids=01", "?ids=-1", "?ids=1e0", "?ids=1&ids=2", `?ids=${tooMany}`]) {
    expect(get(query).status).toBe(400);
  }
});
