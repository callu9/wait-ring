// 닉네임만 담는 데모 세션. 실제 인증이 아니라서 같은 닉네임이면 같은 사용자로 본다.
import "server-only";
import { nicknameError } from "@/features/user/state";

const COOKIE = "waitring_session";
const WEEK = 60 * 60 * 24 * 7;

/** Set-Cookie 값. nickname 이 null 이면 쿠키를 지운다. */
export function sessionCookie(nickname: string | null) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const value = nickname === null ? "" : encodeURIComponent(nickname);
  return `${COOKIE}=${value}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${nickname === null ? 0 : WEEK}${secure}`;
}

/** 요청의 세션 닉네임. 쿠키가 없거나 깨졌거나 닉네임 규칙에 어긋나면 null. */
export function sessionNickname(request: Request) {
  const pair = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE}=`));
  if (!pair) return null;
  try {
    const nickname = decodeURIComponent(pair.slice(COOKIE.length + 1)).trim();
    return nicknameError(nickname) ? null : nickname;
  } catch {
    return null;
  }
}
