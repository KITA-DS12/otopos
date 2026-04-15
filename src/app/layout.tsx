import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const GA_ID = process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID;

export const metadata: Metadata = {
  title: {
    default: "おとぽすと",
    template: "%s | おとぽすと",
  },
  description: "お題を投げると、おすすめの曲が集まる。登録不要、匿名で気軽におすすめを送れます。",
  metadataBase: new URL("https://otopost.app"),
  openGraph: {
    type: "website",
    url: "https://otopost.app",
    title: "おとぽすと",
    description: "お題を投げると、おすすめの曲が集まる。登録不要、匿名で気軽におすすめを送れます。",
    siteName: "おとぽすと",
  },
  twitter: {
    card: "summary_large_image",
    title: "おとぽすと",
    description: "お題を投げると、おすすめの曲が集まる。登録不要、匿名で気軽におすすめを送れます。",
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
      {GA_ID && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}');
            `}
          </Script>
        </>
      )}
      {/* suppressHydrationWarning: パスワードマネージャー等のブラウザ拡張によるDOM注入を無視する */}
      <body suppressHydrationWarning className="min-h-full flex flex-col bg-bg text-text-primary">
        {children}
      </body>
    </html>
  );
}
