import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "教育元宇宙 - 沉浸式虚拟课堂",
  description: "基于WebRTC和3D技术的沉浸式虚拟教育平台"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
