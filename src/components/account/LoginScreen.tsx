"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { AppButton } from "@/components/ui/AppButton";
import { Logo } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";
import { NICKNAME_MAX, NICKNAME_MIN, login, nicknameError } from "@/features/user/state";
import { update } from "@/features/user/useAppState";
import { safeNext } from "./LoginRequired";

export function LoginScreen() {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = nicknameError(nickname);
    if (problem) {
      setError(problem);
      return;
    }
    update((state) => login(state, nickname));
    router.replace(safeNext(new URLSearchParams(window.location.search).get("next")));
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
          <AppButton fullWidth type="submit">
            시작하기
          </AppButton>
        </form>
        <p className="mt-6 rounded-xl bg-fill p-4 text-sm leading-6 text-muted">
          데모 버전이에요. 실제 계정은 만들어지지 않고, 웨이팅·예약·리뷰 기록은 이 브라우저에 닉네임별로 저장돼요. 같은 닉네임으로 다시 시작하면 이어서 볼 수 있어요.
        </p>
      </div>
    </main>
  );
}
