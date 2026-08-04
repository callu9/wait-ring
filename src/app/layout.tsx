import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wait-Ring",
  description: "Restaurant waiting service",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
