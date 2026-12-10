"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { buttonBase, buttonVariants } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAppState, useHydrated } from "@/features/user/useAppState";

export function loginHref(next: string) {
  return `/login?next=${encodeURIComponent(next)}`;
}

const APP_ORIGIN = "http://app.invalid";

/** 로그인 뒤 돌아갈 경로. 브라우저가 해석해도 이 앱 안에 남는 경로만 받고 나머지는 홈으로 보낸다. */
export function safeNext(next: string | null) {
  if (!next?.startsWith("/")) return "/";
  try {
    // 탭·개행·역슬래시는 브라우저가 지우거나 바꿔 읽으므로 정규식 대신 같은 방식으로 해석해 본다.
    const url = new URL(next, APP_ORIGIN);
    // "/.//host" 는 정리하고 나면 "//host" 가 되어 다른 사이트를 가리키므로 함께 막는다.
    if (url.origin !== APP_ORIGIN || url.pathname.startsWith("//")) return "/";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/";
  }
}

/** 로그인해야 볼 수 있는 내용을 감싼다. 저장된 상태를 읽기 전에는 아무것도 그리지 않는다. */
export function LoginRequired({ children, description }: { children: ReactNode; description: string }) {
  const pathname = usePathname();
  const { user } = useAppState();

  if (!useHydrated()) return null;
  if (user) return <>{children}</>;

  return (
    <EmptyState
      action={
        <Link className={`${buttonBase} ${buttonVariants.primary}`} href={loginHref(pathname)}>
          로그인하고 시작하기
        </Link>
      }
      description={description}
      icon="user"
      title="로그인이 필요해요"
    />
  );
}
