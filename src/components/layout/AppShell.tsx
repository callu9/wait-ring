import type { ReactNode } from "react";
import BottomNavigation from "@/components/navigation/BottomNavigation";

/** 데스크톱에서도 휴대폰 폭의 앱 컬럼 하나로 보여 준다. */
export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-surface shadow-[0_0_0_1px_var(--color-line)]">
      <div className="flex-1">{children}</div>
      <BottomNavigation />
    </div>
  );
}
