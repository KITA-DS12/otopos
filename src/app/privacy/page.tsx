import type { Metadata } from "next";
import Link from "next/link";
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
              おとぽすと（以下「本サービス」）は、個人を特定できる情報を収集しません。
              本サービスに投稿されるニックネームおよびコメントは任意入力であり、本人確認を行わないため、
              個人情報保護法上の「個人情報」には該当しません。
            </p>
          </section>

          <section>
            <h2 className="font-semibold mb-2">利用するデータ</h2>
            <p className="text-text-secondary">本サービスは以下のデータを取り扱います。</p>
            <ul className="list-disc list-inside text-text-secondary mt-2 flex flex-col gap-1">
              <li>任意のニックネーム</li>
              <li>楽曲へのコメント（任意）</li>
              <li>選択した楽曲の情報（曲名・アーティスト名・iTunes トラックID）</li>
              <li>合言葉（箱のオーナー認証用。個人とは紐付きません）</li>
            </ul>
            <p className="text-text-secondary mt-3">
              これらのデータはサービスの提供のみを目的として使用し、第三者への提供は行いません。
            </p>
          </section>

          <section>
            <h2 className="font-semibold mb-2">第三者サービスの利用</h2>
            <p className="text-text-secondary">本サービスは以下の第三者サービスを利用しています。</p>
            <ul className="list-disc list-inside text-text-secondary mt-2 flex flex-col gap-1">
              <li>
                <span className="font-medium text-text-primary">Firebase（Google LLC）</span>
                　— データの保存・管理
              </li>
              <li>
                <span className="font-medium text-text-primary">iTunes Search API（Apple Inc.）</span>
                　— 楽曲情報の検索・取得
              </li>
            </ul>
            <p className="text-text-secondary mt-3">
              各サービスのプライバシーポリシーについては、各社のウェブサイトをご確認ください。
            </p>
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
