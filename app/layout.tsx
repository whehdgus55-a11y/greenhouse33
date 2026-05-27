import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "스마트 온실 과제 공유",
  description: "스마트 온실 모델링 이론과 개발 과제를 공유하는 수업 플랫폼"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
