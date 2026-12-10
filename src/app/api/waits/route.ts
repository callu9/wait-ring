import { STORE_ID_PATTERN } from "@/features/store/api";
import type { Wait, WaitsResponse } from "@/features/waiting/api";
import { failure } from "@/server/failure";
import { sessionNickname } from "@/server/session";
import { getStore } from "@/server/stores";
import { joinWait, listWaits } from "@/server/waits";

export function GET(request: Request) {
  const owner = sessionNickname(request);
  if (!owner) return failure("unauthorized");
  return Response.json(listWaits(owner) satisfies WaitsResponse);
}

export async function POST(request: Request) {
  const owner = sessionNickname(request);
  if (!owner) return failure("unauthorized");

  const body = await request.json().catch(() => null);
  const { storeId, adults, children } = body ?? {};
  if (typeof storeId !== "number" || !STORE_ID_PATTERN.test(String(storeId)) || typeof adults !== "number" || typeof children !== "number") {
    return failure("invalid-request");
  }
  const store = getStore(storeId);
  if (!store) return failure("store-not-found");

  const result = joinWait(owner, store, adults, children);
  return "error" in result ? failure(result.error) : Response.json(result.ok satisfies Wait, { status: 201 });
}
