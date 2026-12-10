import { type ApiError } from "@/features/store/api";

// 세션·웨이팅 API 계약. 서버 라우트, useWaits, 테스트의 MSW 핸들러가 함께 쓴다.
export const SESSION_PATH = "/api/session";
export const WAITS_PATH = "/api/waits";
export const waitPath = (id: string) => `${WAITS_PATH}/${id}`;
export const enterPath = (id: string) => `${waitPath(id)}/enter`;
export const advancePath = (storeId: number) => `/api/stores/${storeId}/advance`;

export type WaitStatus = "waiting" | "called" | "done" | "canceled";
export type Wait = {
  id: string;
  storeId: number;
  /** 등록할 때의 매장 이름. 알림 문구에 쓴다. */
  storeName: string;
  /** 대기번호 */
  number: number;
  /** 내 앞에 남은 팀 수 */
  ahead: number;
  initialAhead: number;
  adults: number;
  children: number;
  createdAt: number;
  endedAt?: number;
  status: WaitStatus;
};

export type SessionRequest = { nickname: string };
export type SessionResponse = { nickname: string };
export type JoinRequest = { storeId: number; adults: number; children: number };
/** GET /api/waits: 내 웨이팅만, 최신순. */
export type WaitsResponse = Wait[];
export type AdvanceResponse = { waitingTeams: number };

export type WaitErrorCode = "closed" | "already-waiting" | "ended" | "not-called" | "queue-empty";
/** 실패 응답의 본문. code 는 409 에만 있다. */
export type WaitError = ApiError & { code?: WaitErrorCode };
