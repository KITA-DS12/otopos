"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Music, Copy, Check, ChevronRight, List, LayoutList, Lock, AlertCircle, X } from "lucide-react";
import Header from "@/components/Header";
import LoadingSpinner from "@/components/LoadingSpinner";
import SubmissionCard from "@/components/SubmissionCard";
import SubmissionCardExpanded from "@/components/SubmissionCardExpanded";
import { useItunesLookup } from "@/hooks/useItunesLookup";
import { usePassphrase } from "@/hooks/usePassphrase";
import Footer from "@/components/Footer";
import type { Box, StoredSubmission } from "@/types";
import { DEFAULT_BOX_TITLE } from "@/lib/constants";
import { trackEvent } from "@/lib/analytics";

const VIEW_KEY = "otopost_view";

function buildXShareUrl(text: string, url: string) {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

type PendingAction =
  | { type: "reply"; subId: string }
  | { type: "delete"; subId: string }
  | { type: "deleteBox" };

export default function BoxPageClient() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const justCreated = searchParams.get("created") === "1";

  const [box, setBox] = useState<Box | null>(null);
  const [submissions, setSubmissions] = useState<StoredSubmission[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "card">("list");
  const [showFab, setShowFab] = useState(false);

  // 合言葉認証
  const { passphrase, savePassphrase } = usePassphrase(id);
  const [authed, setAuthed] = useState(false);
  const [passphraseInput, setPassphraseInput] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  // 認証待ちアクション（未認証状態でボタンを押した場合）
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  // 返信モーダル
  const [replyTarget, setReplyTarget] = useState<StoredSubmission | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyError, setReplyError] = useState("");
  const [replySubmitting, setReplySubmitting] = useState(false);

  // 投稿削除確認モーダル
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  // 箱削除確認モーダル
  const [deleteBoxConfirm, setDeleteBoxConfirm] = useState(false);
  const [deleteBoxError, setDeleteBoxError] = useState("");
  const [deleteBoxLoading, setDeleteBoxLoading] = useState(false);

  // 返信後 X シェアモーダル
  const [xShareUrl, setXShareUrl] = useState<string | null>(null);

  // 箱作成後シェアモーダル
  const [showCreatedModal, setShowCreatedModal] = useState(justCreated);

  const ctaRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(VIEW_KEY);
    if (saved === "card" || saved === "list") setViewMode(saved);
  }, []);

  // ?created=1 をバナー表示後にURLから除去
  useEffect(() => {
    if (justCreated) {
      window.history.replaceState(null, "", `/box/${id}`);
    }
  }, [justCreated, id]);

  useEffect(() => {
    Promise.all([
      fetch(`/api/v1/boxes/${id}`).then((r) => r.json()),
      fetch(`/api/v1/boxes/${id}/submissions`).then((r) => r.json()),
    ]).then(([boxData, subData]) => {
      setBox(boxData);
      setSubmissions(subData.submissions ?? []);
      setNextCursor(subData.nextCursor ?? null);
      setLoading(false);
    });
  }, [id]);

  async function loadMore() {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await fetch(`/api/v1/boxes/${id}/submissions?cursor=${nextCursor}`);
      const data = await res.json();
      setSubmissions((prev) => [...prev, ...(data.submissions ?? [])]);
      setNextCursor(data.nextCursor ?? null);
    } finally {
      setLoadingMore(false);
    }
  }

  // CTAが画面外に出たらFABを表示
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowFab(!entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loading]);

  // 保存済み合言葉で自動認証
  useEffect(() => {
    if (passphrase) tryAuth(passphrase, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 認証後にpendingActionを実行
  useEffect(() => {
    if (!authed || !pendingAction) return;
    if (pendingAction.type === "reply") {
      const sub = submissions.find((s) => s.id === pendingAction.subId);
      if (sub) openReply(sub);
    } else if (pendingAction.type === "delete") {
      setDeleteTarget(pendingAction.subId);
    } else if (pendingAction.type === "deleteBox") {
      setDeleteBoxConfirm(true);
    }
    setPendingAction(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed, pendingAction]);

  async function tryAuth(pw: string, silent = false) {
    setAuthLoading(true);
    if (!silent) setAuthError("");
    try {
      const res = await fetch(`/api/v1/boxes/${id}/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passphrase: pw }),
      });
      if (!res.ok) throw new Error("合言葉が違います");
      savePassphrase(pw);
      setAuthed(true);
    } catch (e) {
      if (!silent) setAuthError(e instanceof Error ? e.message : "エラー");
    } finally {
      setAuthLoading(false);
    }
  }

  function handleActionClick(action: PendingAction) {
    if (authed) {
      if (action.type === "reply") {
        const sub = submissions.find((s) => s.id === action.subId);
        if (sub) openReply(sub);
      } else if (action.type === "delete") {
        setDeleteTarget(action.subId);
        setDeleteError("");
      } else if (action.type === "deleteBox") {
        setDeleteBoxConfirm(true);
        setDeleteBoxError("");
      }
    } else {
      setPendingAction(action);
    }
  }

  async function confirmDeleteBox() {
    setDeleteBoxLoading(true);
    setDeleteBoxError("");
    try {
      const res = await fetch(`/api/v1/boxes/${id}`, {
        method: "DELETE",
        headers: { "x-passphrase": encodeURIComponent(passphrase) },
      });
      if (!res.ok) throw new Error();
      // ローカルストレージの「最近作った箱」から除去
      const MY_BOXES_KEY = "otopost_my_boxes";
      const saved = JSON.parse(localStorage.getItem(MY_BOXES_KEY) ?? "[]");
      localStorage.setItem(
        MY_BOXES_KEY,
        JSON.stringify(saved.filter((b: { id: string }) => b.id !== id))
      );
      window.location.href = "/";
    } catch {
      setDeleteBoxError("削除できませんでした。再度お試しください。");
      setDeleteBoxLoading(false);
    }
  }

  function openReply(sub: StoredSubmission) {
    setReplyTarget(sub);
    setReplyText(sub.reply?.comment ?? "");
    setReplyError("");
  }

  async function submitReply() {
    if (!replyTarget || !replyText.trim()) return;
    setReplySubmitting(true);
    setReplyError("");
    const subId = replyTarget.id;
    const trackName = replyTarget.trackName;
    try {
      const res = await fetch(`/api/v1/boxes/${id}/submissions/${subId}/reply`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-passphrase": encodeURIComponent(passphrase),
        },
        body: JSON.stringify({ comment: replyText.trim() }),
      });
      if (!res.ok) throw new Error();
      const json = await res.json();
      setSubmissions((prev) =>
        prev.map((s) => (s.id === subId ? { ...s, reply: json.reply } : s))
      );
    } catch (e) {
      console.error("[submitReply]", e);
      setReplyError("送信できませんでした。再度お試しください。");
      setReplySubmitting(false);
      return;
    }
    setReplySubmitting(false);
    setReplyTarget(null);
    setReplyText("");
    trackEvent("reply_sent");

    const detailUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/box/${id}/submissions/${subId}`
        : "";

    const artistName = replyTarget.artistName;
    const SUFFIX = `\n\n「${trackName} / ${artistName}」\n#おとぽすと`;
    const URL_CHARS = 23;
    const budget = 280 - URL_CHARS - SUFFIX.length - 1;
    const reply = replyText.trim();
    const truncatedReply = reply.length <= budget ? reply : reply.slice(0, budget - 1) + "…";
    const xText = `${truncatedReply}${SUFFIX}`;
    setXShareUrl(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(detailUrl)}`
    );
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleteError("");
    try {
      const res = await fetch(`/api/v1/boxes/${id}/submissions/${deleteTarget}`, {
        method: "DELETE",
        headers: { "x-passphrase": encodeURIComponent(passphrase) },
      });
      if (!res.ok) throw new Error();
      setSubmissions((prev) => prev.filter((s) => s.id !== deleteTarget));
      setDeleteTarget(null);
    } catch {
      setDeleteError("削除できませんでした。再度お試しください。");
    }
  }

  const trackIds = submissions.map((s) => s.trackId);
  const { data: trackMap, loading: tracksLoading } = useItunesLookup(trackIds);

  const pageUrl =
    typeof window !== "undefined"
      ? window.location.href.split("?")[0]
      : "";

  async function copyUrl() {
    await navigator.clipboard.writeText(pageUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    trackEvent("copy_url");
  }

  function toggleView(mode: "list" | "card") {
    setViewMode(mode);
    localStorage.setItem(VIEW_KEY, mode);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  if (!box) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center text-text-muted text-sm">
          箱が見つかりませんでした
        </div>
      </div>
    );
  }

  const xShareText = box.title
    ? `${box.title}\n#おとぽすと`
    : `おすすめの曲を教えてください！\n#おとぽすと`;
  const xShareUrlBox = buildXShareUrl(xShareText, pageUrl);
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        {/* お題カード（OGP画像を流用） */}
        <div className="mb-6">
          <img
            src={`/box/${id}/opengraph-image`}
            alt={box.title || DEFAULT_BOX_TITLE}
            className="w-full rounded-2xl shadow-sm mb-2"
          />
          <p className="text-sm text-text-secondary px-1 text-right">by {box.ownerName}</p>
        </div>

        {/* 投稿CTA */}
        <Link
          ref={ctaRef}
          href={`/box/${id}/post`}
          className="group flex items-center justify-between w-full bg-primary hover:bg-primary-hover text-white rounded-2xl px-5 py-5 mb-4 shadow-md transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Music size={18} />
            </div>
            <div className="text-left">
              <p className="font-bold text-base leading-snug">曲を投稿する</p>
              <p className="text-xs text-white/75 mt-0.5">あなたのおすすめの曲を届けよう</p>
            </div>
          </div>
          <ChevronRight size={18} className="shrink-0 opacity-70 group-hover:translate-x-0.5 transition-transform" />
        </Link>

        {/* オーナー向けアクション */}
        <div className="flex items-center justify-between mb-8 px-1">
          <div className="flex items-center gap-3">
            <a
              href={xShareUrlBox}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("x_share", { context: "box" })}
              className="text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              Xで募集する
            </a>
            <span className="text-border">·</span>
            <button
              onClick={copyUrl}
              className="flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              {copied ? <Check size={13} className="text-primary" /> : <Copy size={13} />}
              {copied ? "コピー済み" : "URLをコピー"}
            </button>
          </div>
        </div>

        {/* 投稿一覧 */}
        {submissions.length === 0 ? (
          <div className="flex flex-col items-center text-center py-16 gap-3">
            <Image src="/logo.png" alt="" width={48} height={48} className="opacity-30" />
            <p className="text-sm text-text-muted">まだ届いていません</p>
            <p className="text-xs text-text-muted">SNSでシェアして曲を集めよう</p>
            <a
              href={xShareUrlBox}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 text-sm text-primary font-medium hover:underline"
            >
              Xでポストする →
            </a>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {/* 件数 + 表示切り替え */}
            <div className="flex items-center justify-between px-1">
              <p className="text-xs text-text-muted font-medium">
                届いた曲 {submissions.length}件
              </p>
              <div className="flex items-center gap-1 bg-bg border border-border rounded-lg p-0.5">
                <button
                  onClick={() => toggleView("list")}
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === "list"
                      ? "bg-surface shadow-sm text-text-primary"
                      : "text-text-muted hover:text-text-secondary"
                  }`}
                  title="リスト表示"
                >
                  <List size={14} />
                </button>
                <button
                  onClick={() => toggleView("card")}
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === "card"
                      ? "bg-surface shadow-sm text-text-primary"
                      : "text-text-muted hover:text-text-secondary"
                  }`}
                  title="カード表示"
                >
                  <LayoutList size={14} />
                </button>
              </div>
            </div>

            {tracksLoading && (
              <p className="text-xs text-text-muted text-center py-2">
                楽曲情報を読み込み中...
              </p>
            )}

            {viewMode === "list"
              ? submissions.map((sub) => (
                  <SubmissionCard
                    key={sub.id}
                    submission={sub}
                    track={trackMap[sub.trackId]}
                    boxId={id}
                    ownerName={box.ownerName}
                    onReplyClick={() => handleActionClick({ type: "reply", subId: sub.id })}
                    onDeleteClick={() => handleActionClick({ type: "delete", subId: sub.id })}
                  />
                ))
              : submissions.map((sub) => (
                  <SubmissionCardExpanded
                    key={sub.id}
                    submission={sub}
                    track={trackMap[sub.trackId]}
                    boxId={id}
                    ownerName={box.ownerName}
                    onReplyClick={() => handleActionClick({ type: "reply", subId: sub.id })}
                    onDeleteClick={() => handleActionClick({ type: "delete", subId: sub.id })}
                  />
                ))}
            {/* もっと見る */}
            {nextCursor && (
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="w-full py-3 text-sm text-text-secondary hover:text-text-primary border border-border rounded-2xl hover:border-primary/40 transition-colors disabled:opacity-50"
              >
                {loadingMore ? "読み込み中..." : "もっと見る"}
              </button>
            )}
          </div>
        )}
      </main>

      {/* 箱を削除する（オーナー向け） */}
      <div className="max-w-2xl mx-auto w-full px-4 pb-4 flex justify-center">
        <button
          onClick={() => handleActionClick({ type: "deleteBox" })}
          className="text-xs text-text-muted hover:text-red-500 transition-colors py-2"
        >
          このお題を削除する
        </button>
      </div>

      <Footer />

      {/* FAB: CTAが見えなくなったら表示 */}
      <div
        className={`fixed bottom-6 right-6 z-40 transition-all duration-200 ${
          showFab ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        <Link
          href={`/box/${id}/post`}
          className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-semibold rounded-full px-5 py-3 shadow-lg transition-colors"
        >
          <Music size={16} />
          曲を投稿する
        </Link>
      </div>

      {/* ── 箱削除確認モーダル ── */}
      {deleteBoxConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => { setDeleteBoxConfirm(false); setDeleteBoxError(""); }}
          />
          <div className="relative bg-surface rounded-2xl p-6 w-full max-w-xs shadow-2xl">
            <h2 className="font-bold text-text-primary mb-1">お題を削除しますか？</h2>
            <p className="text-sm text-text-secondary mb-5">
              届いた曲もすべて削除されます。この操作は取り消せません。
            </p>
            {deleteBoxError && (
              <p className="text-xs text-red-500 mb-3">{deleteBoxError}</p>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => { setDeleteBoxConfirm(false); setDeleteBoxError(""); }}
                className="flex-1 border border-border rounded-xl py-2.5 text-sm font-medium text-text-secondary hover:bg-bg transition-colors"
              >
                キャンセル
              </button>
              <button
                onClick={confirmDeleteBox}
                disabled={deleteBoxLoading}
                className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white rounded-xl py-2.5 text-sm font-semibold transition-colors"
              >
                {deleteBoxLoading ? "削除中..." : "削除する"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 合言葉モーダル ── */}
      {pendingAction && !authed && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => { setPendingAction(null); setAuthError(""); setPassphraseInput(""); }}
          />
          <div className="relative bg-surface rounded-t-3xl sm:rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <div className="text-center mb-5">
              <div className="inline-flex items-center justify-center w-10 h-10 bg-primary-light rounded-2xl mb-3">
                <Lock size={18} className="text-primary" />
              </div>
              <h2 className="font-bold text-text-primary">オーナー確認</h2>
              <p className="text-sm text-text-secondary mt-1">合言葉を入力してください</p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                tryAuth(passphraseInput);
              }}
              className="flex flex-col gap-3"
            >
              <input
                type="text"
                value={passphraseInput}
                onChange={(e) => setPassphraseInput(e.target.value)}
                placeholder="合言葉"
                maxLength={100}
                autoFocus
                autoComplete="off"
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
                disabled={authLoading || !passphraseInput}
                className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-semibold rounded-xl py-2.5 text-sm transition-colors"
              >
                {authLoading ? "確認中..." : "確認する"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── 返信モーダル ── */}
      {replyTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => { setReplyTarget(null); setReplyText(""); setReplyError(""); }}
          />
          <div className="relative bg-surface rounded-t-3xl sm:rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <button
              onClick={() => { setReplyTarget(null); setReplyText(""); setReplyError(""); }}
              className="absolute top-4 right-4 p-1 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg transition-colors"
            >
              <X size={16} />
            </button>
            <h2 className="font-bold text-text-primary mb-0.5">
              {replyTarget.reply ? "返信を編集" : "返信する"}
            </h2>
            <p className="text-sm text-text-muted mb-4 truncate">
              {replyTarget.trackName}
            </p>
            <div className="flex flex-col gap-2">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                maxLength={300}
                rows={3}
                placeholder="感想を書こう..."
                autoFocus
                className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-bg placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors resize-none"
              />
              <p className="text-xs text-text-muted text-right -mt-1">{replyText.length}/300</p>
              {replyError && (
                <p className="text-xs text-red-500">{replyError}</p>
              )}
              <button
                onClick={submitReply}
                disabled={!replyText.trim() || replySubmitting}
                className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-semibold rounded-xl py-2.5 text-sm transition-colors"
              >
                {replySubmitting ? "送信中..." : "返信する"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 削除確認モーダル ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => { setDeleteTarget(null); setDeleteError(""); }}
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

      {/* ── 箱作成後シェアモーダル ── */}
      {showCreatedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowCreatedModal(false)}
          />
          <div className="relative bg-surface rounded-2xl p-6 w-full max-w-xs shadow-2xl">
            <button
              onClick={() => setShowCreatedModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg transition-colors"
            >
              <X size={16} />
            </button>
            <div className="text-center mb-5">
              <p className="text-3xl mb-3">🎉</p>
              <h2 className="font-bold text-text-primary mb-1">箱ができました！</h2>
              <p className="text-sm text-text-secondary">
                SNSでシェアして、おすすめ曲を集めましょう。
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(pageUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="flex items-center justify-center gap-2 border border-border rounded-xl py-2.5 text-sm font-medium text-text-primary hover:bg-bg transition-colors"
              >
                {copied ? <Check size={14} className="text-primary" /> : <Copy size={14} />}
                {copied ? "コピーしました" : "URLをコピー"}
              </button>
              <a
                href={xShareUrlBox}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => { setShowCreatedModal(false); trackEvent("x_share", { context: "box_created" }); }}
                className="flex items-center justify-center gap-2 bg-[#000] hover:bg-[#111] text-white rounded-xl py-2.5 text-sm font-semibold transition-colors"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                シェアする
              </a>
              <button
                onClick={() => setShowCreatedModal(false)}
                className="text-sm text-text-muted hover:text-text-primary py-1.5 transition-colors"
              >
                スキップ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 返信後 X シェアモーダル ── */}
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
                onClick={() => { setXShareUrl(null); trackEvent("x_share", { context: "reply" }); }}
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
