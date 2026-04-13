"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, AlertCircle } from "lucide-react";

const OWNER_NAME_KEY = "otopost_owner_name";

export default function HomePage() {
  const router = useRouter();
  const [ownerName, setOwnerName] = useState("");
  const [title, setTitle] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(OWNER_NAME_KEY);
    if (saved) setOwnerName(saved);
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
      router.push(`/box/${json.id}?created=1`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-surface border-b border-border/50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-2.5">
          <Image src="/logo.png" alt="おとぽすと" width={28} height={28} />
          <span className="text-[17px] font-semibold text-primary tracking-[0.08em]">おとぽすと</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="text-center mb-10">
          <Image
            src="/logo.png"
            alt=""
            width={72}
            height={72}
            className="mx-auto mb-4"
          />
          <h1 className="text-2xl font-bold text-text-primary mb-2">
            好きな曲を、届けてもらおう。
          </h1>
          <p className="text-text-secondary text-sm leading-relaxed">
            箱を作ってSNSでシェアすると、
            <br />
            おすすめの曲を投稿してもらえます。
          </p>
        </div>

        <div className="w-full max-w-md bg-surface border border-border rounded-2xl p-6">
          <h2 className="font-semibold text-text-primary mb-4">箱をつくる</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm text-text-secondary mb-1">
                あなたの名前
                <span className="text-primary ml-1">*</span>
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
                お題
                <span className="text-primary ml-1">*</span>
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
                合言葉
                <span className="text-primary ml-1">*</span>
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
                8文字以上。忘れると戻すことができません。
                <br />
                普段使いのパスワードは使わないでください。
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
      </main>
    </div>
  );
}
