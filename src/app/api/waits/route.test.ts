/** @jest-environment node */
import { POST as login, DELETE as logout } from "@/app/api/session/route";
import { POST as advance } from "@/app/api/stores/[id]/advance/route";
import { GET as getStores } from "@/app/api/stores/route";
import { SESSION_PATH, WAITS_PATH, advancePath, enterPath, waitPath } from "@/features/waiting/api";
import { DELETE as cancel } from "./[id]/route";
import { POST as enter } from "./[id]/enter/route";
import { GET, POST } from "./route";

const request = (path: string, method: string, cookie?: string, body?: string) =>
  new Request(`http://localhost${path}`, { method, headers: cookie ? { cookie } : {}, body });
const context = (id: string) => ({ params: Promise.resolve({ id }) });

async function signIn(nickname: string) {
  const response = await login(request(SESSION_PATH, "POST", undefined, JSON.stringify({ nickname })));
  return response.headers.get("set-cookie")!.split(";")[0];
}
const join = (cookie: string | undefined, body: unknown) =>
  POST(request(WAITS_PATH, "POST", cookie, typeof body === "string" ? body : JSON.stringify(body)));
const party = { storeId: 8, adults: 2, children: 0 };

test("한글 닉네임을 httpOnly 쿠키에 담고, 지울 수 있다", async () => {
  const response = await login(request(SESSION_PATH, "POST", undefined, JSON.stringify({ nickname: " 맛집 탐험가 " })));
  const cookie = response.headers.get("set-cookie")!;

  expect(await response.json()).toEqual({ nickname: "맛집 탐험가" });
  expect(cookie).toBe(`waitring_session=${encodeURIComponent("맛집 탐험가")}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800`);
  expect(GET(request(WAITS_PATH, "GET", `other=1; ${cookie.split(";")[0]}`)).status).toBe(200);

  const cleared = logout();
  expect(cleared.status).toBe(204);
  expect(cleared.headers.get("set-cookie")).toContain("Max-Age=0");
});

test("닉네임이나 본문이 잘못되면 로그인은 400", async () => {
  for (const body of ["", "x", "null", "{}", '{"nickname":3}', '{"nickname":"가"}', '{"nickname":"\\ud800a"}']) {
    expect((await login(request(SESSION_PATH, "POST", undefined, body))).status).toBe(400);
  }
});

test("세션이 없거나 깨졌으면 모든 웨이팅 요청은 401", async () => {
  for (const cookie of [undefined, "waitring_session=", "waitring_session=%E0%A4%A", "waitring_session=a"]) {
    const statuses = [
      GET(request(WAITS_PATH, "GET", cookie)).status,
      (await join(cookie, party)).status,
      (await cancel(request(waitPath("x"), "DELETE", cookie), context("x"))).status,
      (await enter(request(enterPath("x"), "POST", cookie), context("x"))).status,
      (await advance(request(advancePath(8), "POST", cookie), context("8"))).status,
    ];
    expect(statuses).toEqual([401, 401, 401, 401, 401]);
  }
});

test("신청의 400·404·409", async () => {
  const cookie = await signIn("가나");

  for (const body of [
    "x",
    "null",
    { ...party, storeId: "8" },
    { ...party, storeId: 1.5 },
    { ...party, adults: 0 },
    { ...party, adults: 1.5 },
    { ...party, children: -1 },
    { ...party, adults: 8, children: 3 },
    { storeId: 8, adults: 2 },
  ]) {
    expect((await join(cookie, body)).status).toBe(400);
  }
  expect((await join(cookie, { ...party, storeId: 999 })).status).toBe(404);

  const closed = await join(cookie, { ...party, storeId: 7 });
  expect([closed.status, (await closed.json()).code]).toEqual([409, "closed"]);

  expect((await join(cookie, party)).status).toBe(201);
  for (const storeId of [8, 5]) {
    const again = await join(cookie, { ...party, storeId });
    expect([again.status, (await again.json()).code]).toEqual([409, "already-waiting"]);
  }
});

test("남의 웨이팅은 보이지 않고 취소·입장할 수 없다", async () => {
  const mine = await signIn("가나");
  const other = await signIn("다라");
  const { id } = await (await join(mine, party)).json();

  expect(await GET(request(WAITS_PATH, "GET", other)).json()).toEqual([]);
  expect((await cancel(request(waitPath(id), "DELETE", other), context(id))).status).toBe(404);
  expect((await enter(request(enterPath(id), "POST", other), context(id))).status).toBe(404);

  const early = await enter(request(enterPath(id), "POST", mine), context(id));
  expect([early.status, (await early.json()).code]).toEqual([409, "not-called"]);

  const canceled = await cancel(request(waitPath(id), "DELETE", mine), context(id));
  expect([canceled.status, (await canceled.json()).status]).toEqual([200, "canceled"]);
  const again = await cancel(request(waitPath(id), "DELETE", mine), context(id));
  expect([again.status, (await again.json()).code]).toEqual([409, "ended"]);
});

test("진행은 404·409 를 구분하고, 매장 조회는 현재 대기 팀 수를 돌려준다", async () => {
  const cookie = await signIn("가나");
  const teams = async () => (await getStores(request("/api/stores?ids=8", "GET")).json())[0].waitingTeams;
  const run = (id: string) => advance(request(`/api/stores/${id}/advance`, "POST", cookie), context(id));

  await join(cookie, party);
  expect(await teams()).toBe(3);
  expect(await (await run("8")).json()).toEqual({ waitingTeams: 2 });
  expect(await teams()).toBe(2);
  for (const id of ["999", "08", "abc"]) expect((await run(id)).status).toBe(404);
  const empty = await run("5");
  expect([empty.status, (await empty.json()).code]).toEqual([409, "queue-empty"]);
});
