import type { Metadata } from "next";
import { Parisienne } from "next/font/google";
import Providers from "@/components/Providers";
import "./globals.css";

const parisienne = Parisienne({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-parisienne",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SAS — 星火智能体协同决策系统",
  description:
    "基于大语言模型的多 Agent 架构，深度融合量化分析、新闻情绪与风险控制。Spark-Agent-Synergy。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`h-full antialiased ${parisienne.variable}`}>
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
