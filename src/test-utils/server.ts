import { http, type HttpResponseResolver } from "msw";
import { setupServer } from "msw/node";
import { DELETE as logoutRoute, POST as loginRoute } from "@/app/api/session/route";
import { POST as advanceRoute } from "@/app/api/stores/[id]/advance/route";
import { GET as getStoresRoute } from "@/app/api/stores/route";
import { POST as enterRoute } from "@/app/api/waits/[id]/enter/route";
import { DELETE as cancelRoute } from "@/app/api/waits/[id]/route";
import { GET as getWaitsRoute, POST as joinRoute } from "@/app/api/waits/route";
import { STORES_PATH } from "@/features/store/api";
import { SESSION_PATH, WAITS_PATH } from "@/features/waiting/api";

// 브라우저의 쿠키 저장소 대신이다. 라우트의 Set-Cookie 로 바뀌고, 라우트에 넘기는 요청에 붙는다.
let cookie: string | null = null;

/** 로그인 화면을 거치지 않고 세션 쿠키만 만든다. */
export function signIn(nickname: string) {
  cookie = `waitring_session=${encodeURIComponent(nickname)}`;
}

export function signOut() {
  cookie = null;
}

type Route = (request: Request, context: { params: Promise<{ id: string }> }) => Response | Promise<Response>;

function withSession(route: Route): HttpResponseResolver {
  return async ({ params, request }) => {
    const headers = new Headers(request.headers);
    if (cookie) headers.set("cookie", cookie);
    else headers.delete("cookie");
    const body = (await request.text()) || undefined;
    const forwarded = new Request(request.url, { method: request.method, headers, body });
    const response = await route(forwarded, { params: Promise.resolve({ id: String(params.id) }) });
    const next = response.headers.get("set-cookie");
    if (next) cookie = next.includes("Max-Age=0") ? null : next.split(";")[0];
    return response;
  };
}

/**
 * 테스트의 네트워크. 기본 응답은 실제 라우트 핸들러가 만들어서, 화면 테스트와 API 가 같은 계약을 쓴다.
 * 실패·지연은 각 테스트가 server.use 로 덮어쓰고, 테스트가 끝나면 jest.setup 이 되돌린다.
 */
export const server = setupServer(
  http.get(STORES_PATH, ({ request }) => getStoresRoute(request)),
  http.post(SESSION_PATH, withSession(loginRoute)),
  http.delete(SESSION_PATH, withSession(logoutRoute)),
  http.get(WAITS_PATH, withSession(getWaitsRoute)),
  http.post(WAITS_PATH, withSession(joinRoute)),
  http.delete(`${WAITS_PATH}/:id`, withSession(cancelRoute)),
  http.post(`${WAITS_PATH}/:id/enter`, withSession(enterRoute)),
  http.post("/api/stores/:id/advance", withSession(advanceRoute)),
);

/** 지금부터 화면이 보낸 요청의 경로와 쿼리를 차례로 모은다. */
export function recordRequests() {
  const requests: string[] = [];
  server.events.on("request:start", ({ request }) => {
    const url = new URL(request.url);
    requests.push(`${url.pathname}${url.search}`);
  });
  return requests;
}
