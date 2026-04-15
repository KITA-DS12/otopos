"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, AlertCircle, ChevronLeft } from "lucide-react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const OWNER_NAME_KEY = "otopost_owner_name";
const MY_BOXES_KEY = "otopost_my_boxes";
const MAX_MY_BOXES = 5;

type SavedBox = {
  id: string;
  title: string;
  ownerName: string;
  createdAt: string;
};

function saveBox(box: SavedBox) {
  const existing: SavedBox[] = JSON.parse(localStorage.getItem(MY_BOXES_KEY) ?? "[]");
  const updated = [box, ...existing.filter((b) => b.id !== box.id)].slice(0, MAX_MY_BOXES);
  localStorage.setItem(MY_BOXES_KEY, JSON.stringify(updated));
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export default function HomePage() {
  const router = useRouter();
  const [ownerName, setOwnerName] = useState("");
  const [title, setTitle] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [passphraseConfirm, setPassphraseConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [myBoxes, setMyBoxes] = useState<SavedBox[]>([]);
  const [carouselIndex, setCarouselIndex] = useState(0);

  useEffect(() => {
    const savedName = localStorage.getItem(OWNER_NAME_KEY);
    if (savedName) setOwnerName(savedName);
    const savedBoxes: SavedBox[] = JSON.parse(localStorage.getItem(MY_BOXES_KEY) ?? "[]");
    setMyBoxes(savedBoxes);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (passphrase.length < 8) return;
    if (passphrase !== passphraseConfirm) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/v1/boxes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), ownerName: ownerName.trim(), passphrase }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "エラーが発生しました");
      localStorage.setItem(OWNER_NAME_KEY, ownerName.trim());
      saveBox({ id: json.id, title: title.trim(), ownerName: ownerName.trim(), createdAt: new Date().toISOString() });
      router.push(`/box/${json.id}?created=1`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  }

  const prevBox = () => setCarouselIndex((i) => Math.max(0, i - 1));
  const nextBox = () => setCarouselIndex((i) => Math.min(myBoxes.length - 1, i + 1));

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 flex flex-col items-center px-4 py-16">

        {/* ヒーロー */}
        <div className="text-center mb-12">
          <Image src="/logo.png" alt="" width={56} height={56} className="mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-text-primary mb-2">
            お題を投げると、おすすめの曲が集まる。
          </h1>
          <p className="text-text-secondary text-sm leading-relaxed">
            登録不要、匿名で気軽におすすめを送れます。
          </p>
        </div>

        {/* 使い方 */}
        <div className="w-full max-w-md flex justify-between gap-2 mb-10 px-2">
          {[
            { step: "1", label: "箱をつくる", sub: "お題を設定" },
            { step: "2", label: "シェアする", sub: "SNSで拡散" },
            { step: "3", label: "曲が集まる", sub: "おすすめが届く" },
          ].map(({ step, label, sub }, i, arr) => (
            <div key={step} className="flex items-center gap-2 flex-1">
              <div className="flex flex-col items-center flex-1">
                <div className="w-8 h-8 rounded-full bg-primary-light flex items-center justify-center mb-1.5">
                  <span className="text-xs font-bold text-primary">{step}</span>
                </div>
                <p className="text-xs font-semibold text-text-primary">{label}</p>
                <p className="text-[11px] text-text-muted">{sub}</p>
              </div>
              {i < arr.length - 1 && (
                <ChevronRight size={14} className="text-border shrink-0 mb-4" />
              )}
            </div>
          ))}
        </div>

        {/* フォーム */}
        <div className="w-full max-w-md bg-surface border border-border rounded-2xl p-6 mb-10">
          <h2 className="font-semibold text-text-primary mb-5">箱をつくる</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm text-text-secondary mb-1">
                あなたの名前<span className="text-primary ml-1">*</span>
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                maxLength={50}
                placeholder="例：たろう"
                required
                suppressHydrationWarning
                className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-bg placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
              />
              <p className="text-xs text-text-muted text-right mt-0.5">{ownerName.length}/50</p>
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">
                お題<span className="text-primary ml-1">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                placeholder="例：春に聴きたいオススメの曲を教えて"
                required
                suppressHydrationWarning
                className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-bg placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
              />
              <p className="text-xs text-text-muted text-right mt-0.5">{title.length}/100</p>
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">
                合言葉<span className="text-primary ml-1">*</span>
              </label>
              <input
                type="text"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                minLength={8}
                maxLength={100}
                placeholder="返信・削除に使う合言葉"
                autoComplete="off"
                suppressHydrationWarning
                required
                className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-bg placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
              />
              <div className="flex items-start justify-between mt-1.5 gap-2">
                <p className="text-xs text-text-muted">
                  8文字以上。忘れるとオーナーとしてアクセスできなくなります。
                  <br />
                  他サービスのパスワードは使わないでください。
                </p>
                <p className="text-xs text-text-muted shrink-0">{passphrase.length}/100</p>
              </div>
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">
                合言葉（確認）<span className="text-primary ml-1">*</span>
              </label>
              <input
                type="text"
                value={passphraseConfirm}
                onChange={(e) => setPassphraseConfirm(e.target.value)}
                maxLength={100}
                placeholder="もう一度入力"
                autoComplete="off"
                suppressHydrationWarning
                required
                className={`w-full border rounded-xl px-3 py-2.5 text-sm bg-bg placeholder:text-text-muted focus:outline-none transition-colors ${
                  passphraseConfirm && passphrase !== passphraseConfirm
                    ? "border-red-400 focus:border-red-400"
                    : "border-border focus:border-primary"
                }`}
              />
              {passphraseConfirm && passphrase !== passphraseConfirm && (
                <p className="text-xs text-red-500 mt-1">合言葉が一致しません</p>
              )}
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2">
                <AlertCircle size={14} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !ownerName.trim() || !title.trim() || passphrase.length < 8 || passphrase !== passphraseConfirm}
              className="flex items-center justify-center gap-1 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-semibold rounded-xl py-2.5 text-sm transition-colors"
            >
              {loading ? "作成中..." : "箱をつくる"}
              {!loading && <ChevronRight size={16} />}
            </button>
          </form>
        </div>

        {/* 最近作った箱 */}
        {myBoxes.length > 0 && (
          <div className="w-full max-w-md">
            <p className="text-xs font-medium text-text-secondary mb-3 px-1">最近作った箱</p>

            {/* カルーセル：矢印はカード外 */}
            <div className="flex items-center gap-2">
              <button
                onClick={prevBox}
                disabled={carouselIndex === 0}
                className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full border border-border bg-surface hover:bg-bg disabled:opacity-30 transition-colors"
              >
                <ChevronLeft size={16} className="text-text-secondary" />
              </button>

              <div className="flex-1 overflow-hidden rounded-2xl">
                <div
                  className="flex transition-transform duration-300 ease-in-out"
                  style={{ transform: `translateX(-${carouselIndex * 100}%)` }}
                >
                  {myBoxes.map((box) => (
                    <Link
                      key={box.id}
                      href={`/box/${box.id}`}
                      className="w-full shrink-0 bg-surface border border-border rounded-2xl px-5 py-4 block hover:border-primary/40 transition-colors"
                    >
                      <p className="font-semibold text-text-primary truncate mb-1.5">{box.title}</p>
                      <p className="text-xs text-text-muted">
                        {box.ownerName} · {formatDate(box.createdAt)}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>

              <button
                onClick={nextBox}
                disabled={carouselIndex === myBoxes.length - 1}
                className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full border border-border bg-surface hover:bg-bg disabled:opacity-30 transition-colors"
              >
                <ChevronRight size={16} className="text-text-secondary" />
              </button>
            </div>

            {/* ドットインジケーター */}
            {myBoxes.length > 1 && (
              <div className="flex justify-center gap-1.5 mt-3">
                {myBoxes.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCarouselIndex(i)}
                    className={`rounded-full transition-all duration-200 ${
                      i === carouselIndex
                        ? "w-4 h-1.5 bg-primary"
                        : "w-1.5 h-1.5 bg-border hover:bg-text-muted"
                    }`}
                  />
                ))}
              </div>
            )}

            {/* 注意書き */}
            <p className="text-[11px] text-text-muted mt-4 px-1 leading-relaxed">
              この一覧はブラウザに保存されています（最大5件）。
              <br />
              一定期間で一覧から削除されるため、箱のURLはメモしておくことを推奨します。
            </p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
