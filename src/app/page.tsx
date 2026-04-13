"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import Header from "@/components/Header";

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

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 flex flex-col items-center px-4 py-10">

        {/* ヒーロー */}
        <div className="text-center mb-8">
          <Image src="/logo.png" alt="" width={56} height={56} className="mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-text-primary mb-1.5">
            好きな曲を、届けてもらおう。
          </h1>
          <p className="text-text-secondary text-sm leading-relaxed">
            箱を作ってSNSでシェアすると、おすすめの曲を投稿してもらえます。
          </p>
        </div>

        {/* フォーム */}
        <div className="w-full max-w-md bg-surface border border-border rounded-2xl p-6 mb-6">
          <h2 className="font-semibold text-text-primary mb-4">箱をつくる</h2>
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
              <p className="text-xs text-text-muted mt-1.5">
                8文字以上。忘れるとオーナーとしてアクセスできなくなります。
                <br />
                他サービスのパスワードは使わないでください。
              </p>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2">
                <AlertCircle size={14} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !ownerName.trim() || !title.trim() || passphrase.length < 8}
              className="flex items-center justify-center gap-1 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-semibold rounded-xl py-2.5 text-sm transition-colors"
            >
              {loading ? "作成中..." : "箱をつくる"}
              {!loading && <ChevronRight size={16} />}
            </button>
          </form>
        </div>

        {/* 最近作った箱（カルーセル） */}
        {myBoxes.length > 0 && (
          <div className="w-full max-w-md">
            <p className="text-xs font-medium text-text-secondary mb-3 px-1">最近作った箱</p>

            {/* カード */}
            <div className="overflow-hidden rounded-2xl">
              <div
                className="flex transition-transform duration-300 ease-in-out"
                style={{ transform: `translateX(-${carouselIndex * 100}%)` }}
              >
                {myBoxes.map((box) => (
                  <Link
                    key={box.id}
                    href={`/box/${box.id}`}
                    className="w-full shrink-0 bg-surface border border-border rounded-2xl p-5 flex items-center justify-between gap-4 hover:border-primary/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-text-primary truncate mb-1">{box.title}</p>
                      <p className="text-xs text-text-muted">
                        {box.ownerName} · {formatDate(box.createdAt)}
                      </p>
                    </div>
                    <ArrowRight size={16} className="shrink-0 text-text-muted" />
                  </Link>
                ))}
              </div>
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
            <p className="text-[11px] text-text-muted mt-3 px-1 leading-relaxed">
              この一覧はこの端末のブラウザに保存されています。一定期間後に削除される場合があるため、箱のURLはメモしておくことをおすすめします。
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
