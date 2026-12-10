import type { Store } from "./store";

// GET /api/stores 계약. 서버 라우트, useStores, 테스트의 MSW 핸들러가 함께 쓴다.
export const STORES_PATH = "/api/stores";
/** 한 요청에 담을 수 있는 매장 번호 수. 넘으면 서버가 400 으로 거절한다. */
export const MAX_STORE_IDS = 50;

export const storesUrl = (ids: number[]) => `${STORES_PATH}?ids=${ids.join(",")}`;

/** 200: 있는 매장만 목록 순서대로. 없는 번호는 빠진다. */
export type StoresResponse = Store[];
/** 400 같은 실패 응답의 본문. */
export type ApiError = { error: string };
