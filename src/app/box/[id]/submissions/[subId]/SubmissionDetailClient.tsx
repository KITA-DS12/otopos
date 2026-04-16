"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Music, MessageSquare, Trash2, Lock, AlertCircle, X } from "lucide-react";
import Header from "@/components/Header";
import LoadingSpinner from "@/components/LoadingSpinner";
import AppleMusicEmbed from "@/components/AppleMusicEmbed";
import { usePassphrase } from "@/hooks/usePassphrase";
import type { StoredSubmission, ItunesTrack } from "@/types";
import { DEFAULT_BOX_TITLE } from "@/lib/constants";
import { fetchWithJSONP } from "@/lib/itunesJsonp";
import { trackEvent } from "@/lib/analytics";

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

type PendingAction = "reply" | "delete";

export default function SubmissionDetailClient() {
  const { id, subId } = useParams<{ id: string; subId: string }>();
  const router = useRouter();

  const [submission, setSubmission] = useState<StoredSubmission | null>(null);
  const [track, setTrack] = useState<ItunesTrack | null>(null);
  const [ownerName, setOwnerName] = useState<string>("匿名");
  const [boxTitle, setBoxTitle] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // 合言葉認証
  const { passphrase, savePassphrase } = usePassphrase(id);
  const [authed, setAuthed] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [showPassphraseModal, setShowPassphraseModal] = useState(false);
  const [passphraseInput, setPassphraseInput] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // 返信モーダル
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replyError, setReplyError] = useState("");
  const [replySubmitting, setReplySubmitting] = useState(false);

  // 削除確認モーダル
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // 返信後 X シェアモーダル
  const [xShareUrl, setXShareUrl] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch(`/api/v1/boxes/${id}`).then((r) => r.json()),
      fetch(`/api/v1/boxes/${id}/submissions/${subId}`).then((r) => r.json()),
    ]).then(async ([boxData, subData]) => {
      setOwnerName(boxData.ownerName ?? "匿名");
      setBoxTitle(boxData.title || DEFAULT_BOX_TITLE);

      if (subData.error) return;
      setSubmission(subData);

      let lookupResults: ItunesTrack[] = [];
      try {
        const lookupJson = await fetchWithJSONP<{ results?: ItunesTrack[] }>(
          `https://itunes.apple.com/lookup?id=${subData.trackId}&entity=song&country=JP&lang=ja_jp`
        );
        lookupResults = lookupJson.results ?? [];
      } catch (jsonpErr) {
        // JSONP 失敗時はサーバーサイドプロキシ経由で再試行
        console.warn("[iTunes] JSONP failed, falling back to proxy", jsonpErr);
        try {
          const res = await fetch(`/api/v1/itunes/lookup?id=${encodeURIComponent(subData.trackId)}`);
          if (res.ok) {
            const json: { results?: ItunesTrack[] } = await res.json();
            lookupResults = json.results ?? [];
            console.info("[iTunes] proxy fallback succeeded (lookup)");
          }
        } catch { /* lookup は表示のオプション扱いなので無視 */ }
      }
      const item = lookupResults.find(
        (r: ItunesTrack) => String(r.trackId) === subData.trackId
      );
      if (item) setTrack(item);
    })
    .finally(() => setLoading(false));
  }, [id, subId]);

  // 保存済み合言葉で自動認証
  useEffect(() => {
    if (passphrase) tryAuth(passphrase, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      if (!silent) {
        setShowPassphraseModal(false);
        // 認証後に pending だったアクションを実行
        if (pendingAction === "reply") openReplyModal();
        else if (pendingAction === "delete") openDeleteModal();
        setPendingAction(null);
      }
    } catch (e) {
      if (!silent) setAuthError(e instanceof Error ? e.message : "エラー");
    } finally {
      setAuthLoading(false);
    }
  }

  function requireAuth(action: PendingAction) {
    if (authed) {
      if (action === "reply") openReplyModal();
      else openDeleteModal();
    } else {
      setPendingAction(action);
      setPassphraseInput("");
      setAuthError("");
      setShowPassphraseModal(true);
    }
  }

  function openReplyModal() {
    setReplyText(submission?.reply?.comment ?? "");
    setReplyError("");
    setShowReplyModal(true);
  }

  function openDeleteModal() {
    setDeleteError("");
    setShowDeleteModal(true);
  }

  async function submitReply() {
    if (!replyText.trim() || !submission) return;
    setReplySubmitting(true);
    setReplyError("");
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
      setSubmission((prev) => prev ? { ...prev, reply: json.reply } : prev);
      setShowReplyModal(false);
      setReplyText("");
      trackEvent("reply_sent");

      const SUFFIX = `\n\n「${submission.trackName} / ${submission.artistName}」\n#おとぽすと`;
      const URL_CHARS = 23;
      const budget = 280 - URL_CHARS - SUFFIX.length - 1;
      const replyComment = replyText.trim();
      const truncated = replyComment.length <= budget ? replyComment : replyComment.slice(0, budget - 1) + "…";
      const xText = `${truncated}${SUFFIX}`;
      const detailUrl = typeof window !== "undefined" ? window.location.href : "";
      setXShareUrl(`https://twitter.com/intent/tweet?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(detailUrl)}`);
    } catch (e) {
      console.error("[submitReply]", e);
      setReplyError("送信できませんでした。再度お試しください。");
    } finally {
      setReplySubmitting(false);
    }
  }

  async function confirmDelete() {
    setDeleteError("");
    try {
      const res = await fetch(`/api/v1/boxes/${id}/submissions/${subId}`, {
        method: "DELETE",
        headers: { "x-passphrase": passphrase },
      });
      if (!res.ok) throw new Error();
      router.push(`/box/${id}`);
    } catch {
      setDeleteError("削除できませんでした。再度お試しください。");
    }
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

  if (!submission) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center text-text-muted text-sm">
          投稿が見つかりませんでした
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-6">
        <Link
          href={`/box/${id}`}
          className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft size={14} />
          お題ページに戻る
        </Link>

        {/* お題カード */}
        <div className="mb-6">
          <img
            src={`/box/${id}/opengraph-image`}
            alt={boxTitle}
            className="w-full rounded-2xl shadow-sm mb-2"
          />
          <p className="text-sm text-text-secondary px-1 text-right">by {ownerName}</p>
        </div>

        {/* 回答カード */}
        <div className="bg-surface border border-border rounded-2xl overflow-hidden mb-6">
          {track?.trackViewUrl ? (
            <AppleMusicEmbed trackViewUrl={track.trackViewUrl} />
          ) : (
            <div className="flex flex-col items-center text-center px-6 pt-6 pb-4">
              <div className="w-44 h-44 rounded-2xl overflow-hidden shadow-lg bg-border mb-4 shrink-0">
                {track?.artworkUrl100 && (
                  <Image
                    src={track.artworkUrl100.replace("100x100", "600x600")}
                    alt={submission.trackName}
                    width={176}
                    height={176}
                    className="object-cover w-full h-full"
                  />
                )}
              </div>
              <h1 className="font-bold text-xl text-text-primary leading-snug mb-1">
                {submission.trackName}
              </h1>
              <p className="text-sm text-text-secondary">{submission.artistName}</p>
              {track?.collectionName && (
                <p className="text-xs text-text-muted mt-0.5">{track.collectionName}</p>
              )}
            </div>
          )}

          {/* 投稿者のコメント */}
          <div className="px-4 py-4 border-t border-border">
            {submission.comment && (
              <div className="bg-bg rounded-xl px-4 py-3 mb-2">
                <p className="text-sm text-text-primary leading-relaxed">
                  {submission.comment}
                </p>
              </div>
            )}
            <div className="flex items-center justify-between mt-1">
              <p className="text-[10px] text-text-muted">provided courtesy of iTunes</p>
              <p className="text-xs text-text-muted">
                by {submission.nickname} · {formatDate(submission.createdAt)}
              </p>
            </div>
          </div>

          {/* オーナーの返信 */}
          {submission.reply && (
            <div className="border-t border-primary/20 bg-primary-light px-4 py-3">
              <p className="text-xs text-primary font-semibold mb-1.5">
                {ownerName}（オーナー）からの返信
              </p>
              <p className="text-sm text-text-primary leading-relaxed">
                {submission.reply.comment}
              </p>
            </div>
          )}
        </div>

        {/* アクション行 */}
        <div className="flex gap-2 mb-3">
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
              `${submission.trackName} / ${submission.artistName}\n#おとぽすと`
            )}&url=${encodeURIComponent(
              typeof window !== "undefined" ? window.location.href : ""
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("x_share", { context: "submission" })}
            className="flex items-center justify-center gap-2 flex-[2] bg-[#000] hover:bg-[#111] text-white rounded-2xl py-3 text-sm font-semibold transition-colors"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            シェア
          </a>

          <button
            onClick={() => requireAuth("reply")}
            className="flex items-center justify-center gap-1.5 flex-1 border border-border rounded-2xl py-3 text-sm font-medium text-text-secondary hover:text-text-primary hover:border-text-secondary transition-colors"
          >
            <MessageSquare size={14} />
            返信
          </button>

          <button
            onClick={() => requireAuth("delete")}
            className="flex items-center justify-center gap-1.5 flex-1 border border-border rounded-2xl py-3 text-sm font-medium text-text-secondary hover:text-red-500 hover:border-red-300 transition-colors"
          >
            <Trash2 size={14} />
            削除
          </button>
        </div>

        {/* 回答 CTA */}
        <Link
          href={`/box/${id}/post`}
          className="mt-8 group flex items-center justify-between w-full bg-primary hover:bg-primary-hover text-white rounded-2xl px-5 py-5 shadow-md transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Music size={18} />
            </div>
            <div className="text-left">
              <p className="font-bold text-base leading-snug">あなたのおすすめも届けよう</p>
              <p className="text-xs text-white/75 mt-0.5">登録不要・匿名で届けられます</p>
            </div>
          </div>
          <ArrowLeft size={18} className="shrink-0 opacity-70 rotate-180 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </main>

      {/* ── 合言葉モーダル ── */}
      {showPassphraseModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => { setShowPassphraseModal(false); setAuthError(""); setPassphraseInput(""); setPendingAction(null); }}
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
              onSubmit={(e) => { e.preventDefault(); tryAuth(passphraseInput); }}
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
      {showReplyModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => { setShowReplyModal(false); setReplyText(""); setReplyError(""); }}
          />
          <div className="relative bg-surface rounded-t-3xl sm:rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <button
              onClick={() => { setShowReplyModal(false); setReplyText(""); setReplyError(""); }}
              className="absolute top-4 right-4 p-1 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg transition-colors"
            >
              <X size={16} />
            </button>
            <h2 className="font-bold text-text-primary mb-0.5">
              {submission.reply ? "返信を編集" : "返信する"}
            </h2>
            <p className="text-sm text-text-muted mb-4 truncate">{submission.trackName}</p>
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
              {replyError && <p className="text-xs text-red-500">{replyError}</p>}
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
            <p className="text-sm text-text-secondary mb-5">返信内容をXでシェアできます。</p>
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

      {/* ── 削除確認モーダル ── */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => { setShowDeleteModal(false); setDeleteError(""); }}
          />
          <div className="relative bg-surface rounded-2xl p-6 w-full max-w-xs shadow-2xl">
            <h2 className="font-bold text-text-primary mb-1">投稿を削除しますか？</h2>
            <p className="text-sm text-text-secondary mb-5">この操作は取り消せません。</p>
            {deleteError && <p className="text-xs text-red-500 mb-3">{deleteError}</p>}
            <div className="flex gap-2">
              <button
                onClick={() => { setShowDeleteModal(false); setDeleteError(""); }}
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
    </div>
  );
}
