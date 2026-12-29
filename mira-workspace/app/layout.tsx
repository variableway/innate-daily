import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mira Workspace",
  description: "把一件事交给 Mira，让合适的助手一起完成。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
