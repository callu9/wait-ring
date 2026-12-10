import { http } from "msw";
import { setupServer } from "msw/node";
import { GET as getStoresRoute } from "@/app/api/stores/route";
import { STORES_PATH } from "@/features/store/api";

/**
 * 테스트의 네트워크. 기본 응답은 실제 라우트 핸들러가 만들어서, 화면 테스트와 API 가 같은 계약을 쓴다.
 * 실패·지연은 각 테스트가 server.use 로 덮어쓰고, 테스트가 끝나면 jest.setup 이 되돌린다.
 */
export const server = setupServer(http.get(STORES_PATH, ({ request }) => getStoresRoute(request)));

/** 지금부터 화면이 보낸 요청의 경로와 쿼리를 차례로 모은다. */
export function recordRequests() {
  const requests: string[] = [];
  server.events.on("request:start", ({ request }) => {
    const url = new URL(request.url);
    requests.push(`${url.pathname}${url.search}`);
  });
  return requests;
}
