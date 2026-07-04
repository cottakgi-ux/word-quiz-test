import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "실시간 단어 찾기 게임",
  description: "Firebase Realtime Database 기반 실시간 단어 찾기 게임",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
