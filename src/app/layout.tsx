import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import Providers from "@/components/providers";

export const metadata: Metadata = {
  title: "AI Account Hub",
  description: "Manage your Google accounts across AI platforms",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} antialiased bg-[#0a0a0f] text-slate-100`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
