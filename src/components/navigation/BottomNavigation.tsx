"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/Icon";
import { activeWait } from "@/features/user/state";
import { useAppState } from "@/features/user/useAppState";

const navigationItems: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "홈", icon: "home" },
  { href: "/search", label: "검색", icon: "search" },
  { href: "/my-wait", label: "웨이팅", icon: "ticket" },
  { href: "/liked", label: "찜", icon: "heart" },
  { href: "/etc", label: "마이", icon: "user" },
];

// 탭 안에서 한 단계 들어간 화면은 뒤로가기가 있는 머리말을 쓰고 탭 바를 숨긴다.
const hiddenPrefixes = ["/store/", "/login", "/signup", "/alarm", "/etc/"];

function isActiveRoute(pathname: string, href: string) {
  return href === "/" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export default function BottomNavigation({ pathname }: { pathname?: string }) {
  const currentPathname = usePathname();
  const activePathname = pathname ?? currentPathname;
  const hasActiveWait = Boolean(activeWait(useAppState()));

  if (hiddenPrefixes.some((prefix) => activePathname.startsWith(prefix))) return null;

  return (
    <>
      <div aria-hidden="true" className="h-[calc(64px+env(safe-area-inset-bottom))]" />
      <nav
        aria-label="주요 메뉴"
        className="fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-[480px] border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      >
        {navigationItems.map((item) => {
          const isActive = isActiveRoute(activePathname, item.href);
          const showDot = item.href === "/my-wait" && hasActiveWait;

          return (
            <Link
              aria-current={isActive ? "page" : undefined}
              className={`flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors ${isActive ? "text-ink" : "text-muted hover:text-body"}`}
              href={item.href}
              key={item.href}
            >
              <span className="relative">
                <Icon className="size-6" name={item.icon} />
                {showDot && <span className="absolute -right-1 -top-0.5 size-2 rounded-full bg-brand ring-2 ring-surface" />}
              </span>
              <span>
                {item.label}
                {showDot && <span className="sr-only"> (진행 중)</span>}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
