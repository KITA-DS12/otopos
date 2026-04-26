import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "プライバシーポリシー",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-10">
        <h1 className="text-xl font-bold text-text-primary mb-8">プライバシーポリシー</h1>

        <div className="flex flex-col gap-8 text-sm text-text-primary leading-relaxed">
          <section>
            <h2 className="font-semibold mb-2">収集する情報について</h2>
            <p className="text-text-secondary">
              おとぽすと（以下「本サービス」）は、利用者本人を直接特定する氏名、住所、電話番号、メールアドレス等の入力を必須としていません。
            </p>
            <p className="text-text-secondary mt-3">
              本サービスに投稿されるニックネームおよびコメントは任意入力です。これらの情報は、通常、直ちに特定の個人を識別することを目的とするものではありません。
              ただし、入力内容や他の情報との照合によって特定の個人を識別できる場合には、個人情報として関係法令に従い取り扱います。
            </p>
          </section>

          <section>
            <h2 className="font-semibold mb-2">利用するデータ</h2>
            <p className="text-text-secondary">本サービスは以下のデータを取り扱います。</p>
            <ul className="list-disc list-inside text-text-secondary mt-2 flex flex-col gap-1">
              <li>任意のニックネーム</li>
              <li>楽曲へのコメント（任意）</li>
              <li>選択した楽曲の情報（曲名・アーティスト名・iTunes トラックID）</li>
              <li>合言葉（お題のオーナー認証用）</li>
            </ul>
            <p className="text-text-secondary mt-3">
              これらのデータは、本サービスの提供、運営、改善、不正利用防止のために利用し、法令に基づく場合を除き、本人の同意なく第三者に提供しません。
            </p>
          </section>

          <section>
            <h2 className="font-semibold mb-2">第三者サービスの利用</h2>
            <p className="text-text-secondary">
              本サービスは以下の第三者サービスを利用しています。これらのサービスを通じて、通信に関する情報や技術的な情報が各事業者により取り扱われる場合があります。詳細は各事業者のプライバシーポリシーをご確認ください。
            </p>
            <ul className="list-disc list-inside text-text-secondary mt-3 flex flex-col gap-1">
              <li>
                <span className="font-medium text-text-primary">Firebase（Google LLC）</span>
                　— データの保存・管理
              </li>
              <li>
                <span className="font-medium text-text-primary">iTunes Search API（Apple Inc.）</span>
                　— 楽曲情報の検索・取得
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-semibold mb-2">お問い合わせ</h2>
            <p className="text-text-secondary">
              本サービスに関するお問い合わせは{" "}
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
