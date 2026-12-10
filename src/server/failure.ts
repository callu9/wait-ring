import "server-only";
import type { WaitError } from "@/features/waiting/api";
import { MAX_PARTY } from "@/features/user/state";
import type { Failure } from "./waits";

const failures: Record<Failure | "unauthorized" | "store-not-found" | "invalid-request", [number, string]> = {
  "invalid-request": [400, "요청 형식이 올바르지 않아요."],
  "invalid-party": [400, `인원은 성인 1명 이상, 합쳐서 ${MAX_PARTY}명까지예요.`],
  unauthorized: [401, "로그인이 필요해요."],
  "not-found": [404, "웨이팅을 찾을 수 없어요."],
  "store-not-found": [404, "매장을 찾을 수 없어요."],
  closed: [409, "오늘 웨이팅 접수가 마감됐어요."],
  "already-waiting": [409, "이미 웨이팅 중이에요."],
  ended: [409, "이미 끝난 웨이팅이에요."],
  "not-called": [409, "아직 입장 차례가 아니에요."],
  "queue-empty": [409, "기다리는 팀이 없어요."],
};

export function failure(reason: keyof typeof failures) {
  const [status, error] = failures[reason];
  const body = (status === 409 ? { error, code: reason } : { error }) as WaitError;
  return Response.json(body, { status });
}
