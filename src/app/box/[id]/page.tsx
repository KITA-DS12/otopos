"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Music, Copy, Check, ChevronRight, List, LayoutList } from "lucide-react";
import Header from "@/components/Header";
import SubmissionCard from "@/components/SubmissionCard";
import SubmissionCardExpanded from "@/components/SubmissionCardExpanded";
import { useItunesLookup } from "@/hooks/useItunesLookup";
import type { Box, StoredSubmission } from "@/types";
import { DEFAULT_BOX_TITLE } from "@/lib/constants";

const VIEW_KEY = "otopost_view";

function buildXShareUrl(text: string, url: string) {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

export default function BoxPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const justCreated = searchParams.get("created") === "1";

  const [box, setBox] = useState<Box | null>(null);
  const [submissions, setSubmissions] = useState<StoredSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "card">("card");

  useEffect(() => {
    const saved = localStorage.getItem(VIEW_KEY);
    if (saved === "card" || saved === "list") setViewMode(saved);
  }, []);

  useEffect(() => {
    Promise.all([
      fetch(`/api/v1/boxes/${id}`).then((r) => r.json()),
      fetch(`/api/v1/boxes/${id}/submissions`).then((r) => r.json()),
    ]).then(([boxData, subData]) => {
      setBox(boxData);
      setSubmissions(subData.submissions ?? []);
      setLoading(false);
    });
  }, [id]);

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
  }

  function toggleView(mode: "list" | "card") {
    setViewMode(mode);
    localStorage.setItem(VIEW_KEY, mode);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center text-text-muted text-sm">
          読み込み中...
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
  const xShareUrl = buildXShareUrl(xShareText, pageUrl);
  const unrepliedCount = submissions.filter((s) => !s.reply).length;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        {justCreated && (
          <div className="bg-primary-light border border-primary/20 rounded-2xl p-4 mb-6 text-sm text-primary">
            箱ができました。SNSでシェアして曲を集めましょう。
          </div>
        )}

        {/* お題 */}
        <div className="mb-6">
          <p className="text-xs text-text-muted mb-1.5 flex items-center gap-1.5">
            <Image src="/logo.png" alt="" width={14} height={14} />
            おとぽすと
          </p>
          <h1 className="text-2xl font-bold text-text-primary leading-snug">
            {box.title || DEFAULT_BOX_TITLE}
          </h1>
        </div>

        {/* 投稿CTA */}
        <Link
          href={`/box/${id}/post`}
          className="group flex items-center justify-between w-full bg-primary hover:bg-primary-hover text-white rounded-2xl px-5 py-4 mb-4 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Music size={18} />
            </div>
            <div className="text-left">
              <p className="font-bold text-base leading-snug">曲を届ける</p>
              <p className="text-xs text-white/75 mt-0.5">あなたのおすすめ曲を届けよう</p>
            </div>
          </div>
          <ChevronRight size={18} className="shrink-0 opacity-70 group-hover:translate-x-0.5 transition-transform" />
        </Link>

        {/* オーナー向けアクション */}
        <div className="flex items-center gap-3 mb-8 px-1">
          <a
            href={xShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            Xでポスト
          </a>
          <span className="text-border">·</span>
          <button
            onClick={copyUrl}
            className="flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            {copied ? <Check size={13} className="text-primary" /> : <Copy size={13} />}
            {copied ? "コピー済み" : "URLをコピー"}
          </button>
          <span className="text-border">·</span>
          <Link
            href={`/box/${id}/manage`}
            className="flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            返信・削除する
            {unrepliedCount > 0 && (
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-primary text-white text-[10px] font-bold leading-none">
                {unrepliedCount}
              </span>
            )}
          </Link>
        </div>

        {/* 投稿一覧 */}
        {submissions.length === 0 ? (
          <div className="flex flex-col items-center text-center py-16 gap-3">
            <Image src="/logo.png" alt="" width={48} height={48} className="opacity-30" />
            <p className="text-sm text-text-muted">まだ届いていません</p>
            <p className="text-xs text-text-muted">SNSでシェアして曲を集めよう</p>
            <a
              href={xShareUrl}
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
                  />
                ))
              : submissions.map((sub) => (
                  <SubmissionCardExpanded
                    key={sub.id}
                    submission={sub}
                    track={trackMap[sub.trackId]}
                    boxId={id}
                    ownerName={box.ownerName}
                  />
                ))}
          </div>
        )}
      </main>
    </div>
  );
}
