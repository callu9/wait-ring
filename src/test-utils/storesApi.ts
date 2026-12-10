import { getStores } from "@/server/stores";

/**
 * 테스트에서 브라우저의 /api/stores 요청을 서버 목업으로 바로 답한다. 받은 요청 주소를 돌려준다.
 * fail 이 true 를 돌려주는 동안은 500 으로 답한다.
 * shortcut: fetch 를 직접 바꿔 끼운다. API 계약 테스트를 붙이는 2단계에서 MSW 로 바꾼다.
 */
export function serveStoresApi(fail: () => boolean = () => false) {
  const requests: string[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(String(input), "http://localhost");
    requests.push(`${url.pathname}${url.search}`);
    if (fail()) return { ok: false, status: 500, json: async () => ({ error: "test" }) };
    const ids = (url.searchParams.get("ids") ?? "").split(",").map(Number);
    return { ok: true, status: 200, json: async () => getStores(ids) };
  }) as typeof fetch;
  return requests;
}
