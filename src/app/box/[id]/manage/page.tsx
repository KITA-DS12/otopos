"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Trash2, AlertCircle, Lock, X } from "lucide-react";
import Header from "@/components/Header";
import { usePassphrase } from "@/hooks/usePassphrase";
import { useItunesLookup } from "@/hooks/useItunesLookup";
import type { Box, StoredSubmission } from "@/types";
import { DEFAULT_BOX_TITLE } from "@/lib/constants";

export default function ManagePage() {
  const { id } = useParams<{ id: string }>();
  const { passphrase, savePassphrase } = usePassphrase(id);

  const [box, setBox] = useState<Box | null>(null);
  const [submissions, setSubmissions] = useState<StoredSubmission[]>([]);
  const [authed, setAuthed] = useState(false);
  const [input, setInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  // 返信フォームを開いているカードのID
  const [replyOpen, setReplyOpen] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyError, setReplyError] = useState("");
  const [replySubmitting, setReplySubmitting] = useState(false);
  // 返信送信後のXシェアプロンプト
  const [xShareUrl, setXShareUrl] = useState<string | null>(null);
  // 削除確認モーダル
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (passphrase) tryAuth(passphrase);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function tryAuth(pw: string) {
    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await fetch(`/api/v1/boxes/${id}/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passphrase: pw }),
      });
      if (!res.ok) throw new Error("合言葉が違います");
      savePassphrase(pw);
      setAuthed(true);
      loadData();
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : "エラー");
    } finally {
      setAuthLoading(false);
    }
  }

  async function loadData() {
    const [boxRes, subRes] = await Promise.all([
      fetch(`/api/v1/boxes/${id}`).then((r) => r.json()),
      fetch(`/api/v1/boxes/${id}/submissions`).then((r) => r.json()),
    ]);
    setBox(boxRes);
    setSubmissions(subRes.submissions ?? []);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleteError("");
    try {
      const res = await fetch(`/api/v1/boxes/${id}/submissions/${deleteTarget}`, {
        method: "DELETE",
        headers: { "x-passphrase": passphrase },
      });
      if (!res.ok) throw new Error();
      setSubmissions((prev) => prev.filter((s) => s.id !== deleteTarget));
      setDeleteTarget(null);
    } catch {
      setDeleteError("削除できませんでした。再度お試しください。");
    }
  }

  async function submitReply(subId: string, trackName: string) {
    if (!replyText.trim()) return;
    setReplySubmitting(true);
    setReplyError("");
    try {
      const res = await fetch(`/api/v1/boxes/${id}/submissions/${subId}/reply`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-passphrase": passphrase,
        },
        body: JSON.stringify({ comment: replyText.trim() }),
      });
      if (!res.ok) throw new Error();
      const json = await res.json();
      setSubmissions((prev) =>
        prev.map((s) => (s.id === subId ? { ...s, reply: json.reply } : s))
      );
    } catch {
      setReplyError("送信できませんでした。再度お試しください。");
      setReplySubmitting(false);
      return;
    }
    setReplySubmitting(false);

    const detailUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/box/${id}/submissions/${subId}`
        : "";

    // Xの文字数上限280字。t.co短縮後URLは23字換算なので残り257字。
    // 末尾の「\n#おとぽすと」と改行を確保した上で返信を省略する。
    const SUFFIX = "\n#おとぽすと";
    const PREFIX = `「${trackName}」を届けてもらいました！\n\n`;
    const URL_CHARS = 23; // t.co換算
    const budget = 280 - URL_CHARS - PREFIX.length - SUFFIX.length - 1; // -1: URLとの間の改行
    const reply = replyText.trim();
    const truncatedReply =
      reply.length <= budget ? reply : reply.slice(0, budget - 1) + "…";
    const xText = `${PREFIX}${truncatedReply}${SUFFIX}`;
    setXShareUrl(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(detailUrl)}`
    );

    setReplyOpen(null);
    setReplyText("");
  }

  function openReply(sub: StoredSubmission) {
    setReplyOpen(sub.id);
    setReplyText(sub.reply?.comment ?? "");
  }

  const trackIds = submissions.map((s) => s.trackId);
  const { data: trackMap } = useItunesLookup(authed ? trackIds : []);

  // ── 認証前 ──────────────────────────────────────────────
  if (!authed) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center px-4">
          <div className="w-full max-w-sm">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-light rounded-2xl mb-3">
                <Lock size={22} className="text-primary" />
              </div>
              <h1 className="font-bold text-text-primary text-lg">
                オーナー専用
              </h1>
              <p className="text-sm text-text-secondary mt-1">
                届いた曲への返信・削除ができます
              </p>
            </div>
            <div className="bg-surface border border-border rounded-2xl p-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  tryAuth(input);
                }}
                className="flex flex-col gap-3"
              >
                <input
                  type="password"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="合言葉を入力"
                  maxLength={100}
                  autoComplete="current-password"
                  className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-bg placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
                />
                {authError && (
                  <div className="flex items-center gap-2 text-sm text-red-600">
                    <AlertCircle size={13} />
                    {authError}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={authLoading || !input}
                  className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-semibold rounded-xl py-2.5 text-sm transition-colors"
                >
                  {authLoading ? "確認中..." : "入る"}
                </button>
              </form>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ── 認証後 ──────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
        <Link
          href={`/box/${id}`}
          className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft size={14} />
          箱に戻る
        </Link>

        <h1 className="font-bold text-text-primary mb-0.5">届いた曲</h1>
        {box && (
          <p className="text-sm text-text-muted mb-6">
            {box.title || DEFAULT_BOX_TITLE}
          </p>
        )}

        {submissions.length === 0 ? (
          <p className="text-sm text-text-muted text-center py-16">
            まだ届いていません
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {submissions.map((sub) => {
              const track = trackMap[sub.trackId];
              const artworkUrl = track?.artworkUrl100.replace("100x100", "300x300");
              const isReplyOpen = replyOpen === sub.id;

              return (
                <div
                  key={sub.id}
                  className="bg-surface border border-border rounded-2xl p-4"
                >
                  {/* 楽曲情報 */}
                  <div className="flex gap-3">
                    <div className="shrink-0 w-12 h-12 rounded-lg overflow-hidden bg-border">
                      {artworkUrl && (
                        <Image
                          src={artworkUrl}
                          alt={sub.trackName}
                          width={48}
                          height={48}
                          className="object-cover w-full h-full"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{sub.trackName}</p>
                      <p className="text-xs text-text-secondary truncate">{sub.artistName}</p>
                      {sub.comment && (
                        <p className="text-sm text-text-primary mt-1.5 leading-relaxed">{sub.comment}</p>
                      )}
                      <p className="text-xs text-text-muted mt-1">{sub.nickname}</p>
                    </div>
                    <button
                      onClick={() => setDeleteTarget(sub.id)}
                      className="shrink-0 p-1.5 rounded-xl hover:bg-bg transition-colors text-text-muted hover:text-red-500"
                      title="削除"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  {/* 既存の返信 */}
                  {sub.reply && !isReplyOpen && (
                    <div className="mt-3 pl-3 border-l-2 border-primary/30">
                      <p className="text-xs text-primary font-medium mb-0.5">あなたの返信</p>
                      <p className="text-sm text-text-primary leading-relaxed">{sub.reply.comment}</p>
                      <button
                        onClick={() => openReply(sub)}
                        className="text-xs text-text-muted hover:text-text-primary mt-1 transition-colors"
                      >
                        編集する
                      </button>
                    </div>
                  )}

                  {/* 返信ボタン（未返信時） */}
                  {!sub.reply && !isReplyOpen && (
                    <button
                      onClick={() => openReply(sub)}
                      className="mt-3 w-full text-sm text-primary font-medium border border-primary/30 hover:bg-primary-light rounded-xl py-2 transition-colors"
                    >
                      この曲に返信する
                    </button>
                  )}

                  {/* 返信フォーム */}
                  {isReplyOpen && (
                    <div className="mt-3 flex flex-col gap-2">
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        maxLength={300}
                        rows={2}
                        placeholder="感想を書こう..."
                        autoFocus
                        className="w-full border border-border rounded-xl px-3 py-2 text-sm bg-bg placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors resize-none"
                      />
                      <p className="text-xs text-text-muted text-right -mt-1">{replyText.length}/300</p>
                      {replyError && (
                        <p className="text-xs text-red-500">{replyError}</p>
                      )}
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => {
                            setReplyOpen(null);
                            setReplyText("");
                            setReplyError("");
                          }}
                          className="text-xs text-text-muted hover:text-text-primary px-3 py-1.5 rounded-xl transition-colors"
                        >
                          キャンセル
                        </button>
                        <button
                          onClick={() => submitReply(sub.id, sub.trackName)}
                          disabled={!replyText.trim() || replySubmitting}
                          className="text-xs bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-semibold px-4 py-1.5 rounded-xl transition-colors"
                        >
                          {replySubmitting ? "送信中..." : "返信する"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* 削除確認モーダル */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setDeleteTarget(null)}
          />
          <div className="relative bg-surface rounded-2xl p-6 w-full max-w-xs shadow-2xl">
            <h2 className="font-bold text-text-primary mb-1">投稿を削除しますか？</h2>
            <p className="text-sm text-text-secondary mb-5">この操作は取り消せません。</p>
            {deleteError && (
              <p className="text-xs text-red-500 mb-3">{deleteError}</p>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => { setDeleteTarget(null); setDeleteError(""); }}
                className="flex-1 border border-border rounded-xl py-2.5 text-sm font-medium text-text-secondary hover:bg-bg transition-colors"
              >
                キャンセル
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-xl py-2.5 text-sm font-semibold transition-colors"
              >
                削除する
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 返信後のXシェアプロンプト */}
      {xShareUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setXShareUrl(null)}
          />
          <div className="relative bg-surface rounded-2xl p-6 w-full max-w-xs shadow-2xl">
            <button
              onClick={() => setXShareUrl(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg transition-colors"
            >
              <X size={16} />
            </button>
            <h2 className="font-bold text-text-primary mb-1">返信しました！</h2>
            <p className="text-sm text-text-secondary mb-5">
              返信内容をXでシェアできます。
            </p>
            <div className="flex flex-col gap-2">
              <a
                href={xShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setXShareUrl(null)}
                className="block text-center bg-[#000] hover:bg-[#111] text-white rounded-xl py-2.5 text-sm font-semibold transition-colors"
              >
                Xでシェアする
              </a>
              <button
                onClick={() => setXShareUrl(null)}
                className="text-sm text-text-muted hover:text-text-primary py-1.5 transition-colors"
              >
                スキップ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
