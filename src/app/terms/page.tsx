import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "利用規約",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-10">
        <h1 className="text-xl font-bold text-text-primary mb-8">利用規約</h1>

        <div className="flex flex-col gap-8 text-sm text-text-primary leading-relaxed">
          <section>
            <h2 className="font-semibold mb-2">サービスの概要</h2>
            <p className="text-text-secondary">
              おとぽすと（以下「本サービス」）は、おすすめの楽曲をリクエストし、受け取るためのサービスです。
              本サービスをご利用いただくことで、以下の規約に同意したものとみなします。
            </p>
          </section>

          <section>
            <h2 className="font-semibold mb-2">禁止事項</h2>
            <p className="text-text-secondary">以下の行為を禁止します。</p>
            <ul className="list-disc list-inside text-text-secondary mt-2 flex flex-col gap-1">
              <li>他者を誹謗中傷する内容の投稿</li>
              <li>著作権・肖像権などの知的財産権を侵害する行為</li>
              <li>本サービスの運営を妨害する行為</li>
              <li>法令または公序良俗に反する行為</li>
              <li>その他、運営者が不適切と判断する行為</li>
            </ul>
          </section>

          <section>
            <h2 className="font-semibold mb-2">投稿コンテンツ</h2>
            <p className="text-text-secondary">
              投稿されたコメントやニックネームについて、運営者は本サービスの改善・運営のために利用する場合があります。
              不適切と判断した投稿は予告なく削除することがあります。
            </p>
          </section>

          <section>
            <h2 className="font-semibold mb-2">免責事項</h2>
            <p className="text-text-secondary">
              本サービスはいかなる保証も行いません。サービスの停止・変更・終了によって生じた損害について、
              運営者は責任を負いません。
            </p>
          </section>

          <section>
            <h2 className="font-semibold mb-2">規約の変更</h2>
            <p className="text-text-secondary">
              本規約は予告なく変更される場合があります。変更後も本サービスをご利用いただいた場合、
              変更後の規約に同意したものとみなします。
            </p>
          </section>

          <section>
            <h2 className="font-semibold mb-2">お問い合わせ</h2>
            <p className="text-text-secondary">
              本規約に関するお問い合わせは{" "}
              <a
                href="mailto:otopost.support@gmail.com"
                className="text-primary hover:underline"
              >
                otopost.support@gmail.com
              </a>{" "}
              までご連絡ください。
            </p>
          </section>

          <p className="text-xs text-text-muted">制定日：2026年4月15日</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
