import type { ReactNode } from "react";
import BottomNavigation from "@/components/navigation/BottomNavigation";
import { SessionProvider } from "@/features/auth/session";

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <div className="min-h-dvh pb-14">{children}</div>
      <BottomNavigation />
    </SessionProvider>
  );
}
