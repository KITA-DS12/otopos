import Link from "next/link";
import Header from "@/components/Header";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <p className="text-5xl font-bold text-border mb-4">404</p>
        <p className="text-text-primary font-semibold mb-1">ページが見つかりませんでした</p>
        <p className="text-sm text-text-muted mb-8">
          URLが間違っているか、削除された可能性があります。
        </p>
        <Link
          href="/"
          className="bg-primary hover:bg-primary-hover text-white font-semibold rounded-xl px-6 py-2.5 text-sm transition-colors"
        >
          トップへ戻る
        </Link>
      </main>
    </div>
  );
}
