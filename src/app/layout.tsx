import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "마케팅 품앗이",
  description: "멤버들이 순번대로 서로의 홍보를 조직적으로 도와주는 마케팅 품앗이 서비스",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
