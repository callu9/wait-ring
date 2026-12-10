"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { AppButton } from "@/components/ui/AppButton";
import { Logo } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";
import { NICKNAME_MAX, NICKNAME_MIN, login, nicknameError } from "@/features/user/state";
import { update } from "@/features/user/useAppState";
import type { ApiError } from "@/features/store/api";
import { SESSION_PATH, type SessionRequest, type SessionResponse } from "@/features/waiting/api";
import { resetWaitsCache } from "@/features/waiting/useWaits";
import { safeNext } from "./LoginRequired";

const RETRY_MESSAGE = "로그인하지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.";

export function LoginScreen() {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = nicknameError(nickname);
    if (problem) {
      setError(problem);
      return;
    }
    setPending(true);
    setError(null);
    try {
      const response = await fetch(SESSION_PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname } satisfies SessionRequest),
      });
      if (response.ok) {
        const session = (await response.json()) as SessionResponse;
        resetWaitsCache();
        update((state) => login(state, session.nickname));
        router.replace(safeNext(new URLSearchParams(window.location.search).get("next")));
        return;
      }
      setError(response.status === 400 ? ((await response.json()) as ApiError).error : RETRY_MESSAGE);
    } catch {
      setError(RETRY_MESSAGE);
    }
    setPending(false);
  }

  return (
    <main className="pb-10">
      <PageHeader backHref="/" title="로그인" />
      <div className="px-5 pt-10">
        <Logo />
        <h2 className="mt-5 text-[26px] font-extrabold leading-tight tracking-tight text-ink">
          닉네임만 정하면{" "}
          <br />
          바로 시작할 수 있어요
        </h2>
        <form className="mt-8 space-y-6" noValidate onSubmit={submit}>
          <TextField
            autoComplete="nickname"
            error={error ?? undefined}
            hint={`${NICKNAME_MIN}~${NICKNAME_MAX}자`}
            id="login-nickname"
            label="닉네임"
            maxLength={NICKNAME_MAX}
            onChange={(event) => {
              setNickname(event.target.value);
              setError(null);
            }}
            placeholder="예: 맛집탐험가"
            value={nickname}
          />
          <AppButton disabled={pending} fullWidth type="submit">
            시작하기
          </AppButton>
        </form>
        <p className="mt-6 rounded-xl bg-fill p-4 text-sm leading-6 text-muted">
          데모 버전이에요. 실제 계정은 만들어지지 않고, 예약·리뷰 기록은 이 브라우저에 닉네임별로 저장되고, 웨이팅은 데모 서버에 잠시 보관돼요. 같은 닉네임으로 다시 시작하면 이어서 볼 수 있어요.
        </p>
      </div>
    </main>
  );
}
