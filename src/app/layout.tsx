import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "おとぽすと",
  description: "音楽を、誰かへ届ける箱。",
  openGraph: {
    title: "おとぽすと",
    description: "音楽を、誰かへ届ける箱。",
    siteName: "おとぽすと",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      <body className="min-h-full flex flex-col bg-bg text-text-primary">
        {children}
      </body>
    </html>
  );
}
