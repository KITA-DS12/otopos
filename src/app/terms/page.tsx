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
              利用者は自己の責任において本サービスを利用するものとします。
            </p>
            <p className="text-text-secondary mt-3">
              未成年者が本サービスを利用する場合は、法定代理人の同意を得たうえで利用するものとします。
            </p>
          </section>

          <section>
            <h2 className="font-semibold mb-2">禁止事項</h2>
            <p className="text-text-secondary">以下の行為を禁止します。</p>
            <ul className="list-disc list-inside text-text-secondary mt-2 flex flex-col gap-1">
              <li>他者を誹謗中傷する内容の投稿</li>
              <li>著作権・肖像権などの知的財産権を侵害する行為</li>
              <li>他人になりすます行為</li>
              <li>不正アクセス、リバースエンジニアリング、スクレイピングその他これらに類する行為</li>
              <li>本サービスまたは第三者の設備に過度な負荷をかける行為</li>
              <li>合言葉を不正に取得、使用または第三者へ共有する行為</li>
              <li>反社会的勢力に関与し、またはその利益に資する行為</li>
              <li>法令または公序良俗に反する行為</li>
              <li>その他、運営者が不適切と判断する行為</li>
            </ul>
          </section>

          <section>
            <h2 className="font-semibold mb-2">投稿コンテンツ</h2>
            <p className="text-text-secondary">
              利用者は、自らの責任においてニックネームおよびコメントを投稿するものとし、投稿内容について必要な権利を有し、または適法に利用できることを保証するものとします。
            </p>
            <p className="text-text-secondary mt-3">
              運営者は、本サービスの提供、維持、改善、不正利用防止のために必要な範囲で投稿内容を利用、表示、複製できるものとします。
              また、禁止事項に違反すると判断した投稿その他本サービス運営上不適切と判断した投稿を、事前の通知なく削除できるものとします。
            </p>
          </section>

          <section>
            <h2 className="font-semibold mb-2">免責事項</h2>
            <p className="text-text-secondary">
              本サービスの内容、継続性、正確性、有用性、特定目的への適合性について、運営者は保証しません。
            </p>
            <p className="text-text-secondary mt-3">
              運営者は、本サービスの停止、変更、終了、投稿内容の削除または消失その他本サービスに関連して利用者に生じた損害について、運営者に故意または重過失がある場合を除き、責任を負いません。
              なお、運営者の軽過失により損害が生じた場合の責任は、直接かつ通常の損害に限られるものとします。
            </p>
          </section>

          <section>
            <h2 className="font-semibold mb-2">規約の変更</h2>
            <p className="text-text-secondary">
              運営者は、法令の変更、本サービス内容の変更その他合理的な必要がある場合に、本規約を変更することがあります。
              変更後の規約の内容および効力発生日は、本サービス上への掲載その他適切な方法により周知します。
              変更後の規約は、効力発生日から適用されます。
            </p>
          </section>

          <section>
            <h2 className="font-semibold mb-2">準拠法・管轄裁判所</h2>
            <p className="text-text-secondary">
              本規約の準拠法は日本法とします。本サービスに関して運営者と利用者との間で紛争が生じた場合は、運営者所在地を管轄する裁判所を第一審の管轄裁判所とします。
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
