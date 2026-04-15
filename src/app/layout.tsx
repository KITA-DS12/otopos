import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "おとぽすと",
    template: "%s | おとぽすと",
  },
  description: "音楽を、誰かへ届ける箱。",
  metadataBase: new URL("https://otopost.app"),
  openGraph: {
    type: "website",
    url: "https://otopost.app",
    title: "おとぽすと",
    description: "音楽を、誰かへ届ける箱。",
    siteName: "おとぽすと",
  },
  twitter: {
    card: "summary_large_image",
    title: "おとぽすと",
    description: "音楽を、誰かへ届ける箱。",
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      {/* suppressHydrationWarning: パスワードマネージャー等のブラウザ拡張によるDOM注入を無視する */}
      <body suppressHydrationWarning className="min-h-full flex flex-col bg-bg text-text-primary">
        {children}
      </body>
    </html>
  );
}
