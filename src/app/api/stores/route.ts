import { MAX_STORE_IDS, STORE_ID_PATTERN, type ApiError, type StoresResponse } from "@/features/store/api";
import { getStores } from "@/server/stores";

/**
 * GET /api/stores?ids=1,4,8 → 있는 매장만 목록 순서대로 돌려준다.
 * 브라우저에 저장된 기록(웨이팅·예약·찜·리뷰)이 가리키는 매장을 화면이 받아 갈 때 쓴다.
 * shortcut: 아이디 목록 조회만 있다. 검색·정렬은 서버 컴포넌트가 직접 하며, 브라우저에서 필요해지면 여기에 붙인다.
 */
export function GET(request: Request) {
  const values = new URL(request.url).searchParams.getAll("ids");
  const parts = (values[0] ?? "").split(",");

  // ids 는 한 번만, "01"·"1e0" 처럼 같은 수를 가리키는 다른 표기와 빈 값 없이 받는다.
  if (values.length !== 1 || parts.length > MAX_STORE_IDS || !parts.every((part) => STORE_ID_PATTERN.test(part))) {
    return Response.json({ error: `ids 는 쉼표로 구분한 매장 번호 1~${MAX_STORE_IDS}개여야 해요.` } satisfies ApiError, { status: 400 });
  }

  return Response.json(getStores(parts.map(Number)) satisfies StoresResponse);
}
