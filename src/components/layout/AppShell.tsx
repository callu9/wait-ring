import type { ReactNode } from "react";
import BottomNavigation from "@/components/navigation/BottomNavigation";
import { SessionProvider } from "@/features/auth/session";

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <div className="min-h-dvh pb-[calc(72px+env(safe-area-inset-bottom))]">{children}</div>
      <BottomNavigation />
    </SessionProvider>
  );
}
