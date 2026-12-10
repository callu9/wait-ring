import type { ApiError } from "@/features/store/api";
import type { SessionResponse } from "@/features/waiting/api";
import { nicknameError } from "@/features/user/state";
import { failure } from "@/server/failure";
import { sessionCookie } from "@/server/session";

/** POST /api/session { nickname } → 닉네임을 세션 쿠키에 담는다. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.nickname !== "string") return failure("invalid-request");

  const nickname = body.nickname.trim();
  const problem = nicknameError(nickname);
  if (problem) return Response.json({ error: problem } satisfies ApiError, { status: 400 });

  let cookie: string;
  try {
    cookie = sessionCookie(nickname);
  } catch {
    // 짝이 없는 서로게이트는 쿠키에 넣을 수 없다.
    return failure("invalid-request");
  }
  return Response.json({ nickname } satisfies SessionResponse, { headers: { "Set-Cookie": cookie } });
}

export function DELETE() {
  return new Response(null, { status: 204, headers: { "Set-Cookie": sessionCookie(null) } });
}
