import "@testing-library/jest-dom";
import { resetWaitsCache } from "@/features/waiting/useWaits";
import { resetWaits } from "@/server/waits";
import { server, signOut } from "@/test-utils/server";

// 핸들러가 없는 요청은 막기만 하면 화면이 오류 상태로 바뀔 뿐 테스트는 통과할 수 있다.
// 그래서 모아 두었다가 그 테스트를 실패시켜, 화면이 계약 밖의 주소를 부르면 바로 드러나게 한다.
const unhandled: string[] = [];

beforeAll(() =>
  server.listen({
    onUnhandledRequest: (request, print) => {
      unhandled.push(`${request.method} ${request.url}`);
      print.error();
    },
  }),
);
afterEach(() => {
  server.resetHandlers();
  server.events.removeAllListeners();
  resetWaits();
  signOut();
  resetWaitsCache();
  const requests = unhandled.splice(0);
  if (requests.length > 0) throw new Error(`MSW 핸들러가 없는 요청을 보냈어요: ${requests.join(", ")}`);
});
afterAll(() => server.close());
