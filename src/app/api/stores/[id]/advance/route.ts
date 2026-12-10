import { STORE_ID_PATTERN } from "@/features/store/api";
import type { AdvanceResponse } from "@/features/waiting/api";
import { failure } from "@/server/failure";
import { sessionNickname } from "@/server/session";
import { getStore } from "@/server/stores";
import { advanceQueue } from "@/server/waits";

/** 데모 진행. 로그인한 누구나 맨 앞 팀을 들일 수 있다. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sessionNickname(request)) return failure("unauthorized");

  const { id } = await params;
  const store = STORE_ID_PATTERN.test(id) ? getStore(Number(id)) : null;
  if (!store) return failure("store-not-found");

  const result = advanceQueue(store);
  return "error" in result ? failure(result.error) : Response.json(result.ok satisfies AdvanceResponse);
}
