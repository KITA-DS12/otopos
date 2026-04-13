"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Music, Settings, Copy, Check } from "lucide-react";
import Header from "@/components/Header";
import SubmissionCard from "@/components/SubmissionCard";
import { useItunesLookup } from "@/hooks/useItunesLookup";
import type { Box, StoredSubmission } from "@/types";
import { DEFAULT_BOX_TITLE } from "@/lib/constants";

export default function BoxPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const justCreated = searchParams.get("created") === "1";

  const [box, setBox] = useState<Box | null>(null);
  const [submissions, setSubmissions] = useState<StoredSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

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

  const pageUrl = typeof window !== "undefined" ? window.location.href.split("?")[0] : "";

  async function copyUrl() {
    await navigator.clipboard.writeText(pageUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        {/* 箱作成直後の案内 */}
        {justCreated && (
          <div className="bg-primary-light border border-primary/20 rounded-2xl p-4 mb-6 text-sm text-primary">
            箱ができました。URLをシェアして曲を集めましょう。
          </div>
        )}

        {/* 箱ヘッダー */}
        <div className="bg-surface border border-border rounded-2xl p-5 mb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <Image src="/logo.png" alt="" width={40} height={40} />
              <div>
                <p className="text-xs text-text-muted mb-0.5">おとぽすと</p>
                <h1 className="font-bold text-text-primary leading-snug">
                  {box.title || DEFAULT_BOX_TITLE}
                </h1>
              </div>
            </div>
            <Link
              href={`/box/${id}/manage`}
              className="shrink-0 p-2 rounded-xl hover:bg-bg transition-colors text-text-muted"
              title="管理画面"
            >
              <Settings size={18} />
            </Link>
          </div>

          {/* URLコピー */}
          <div className="flex gap-2 mt-4">
            <input
              readOnly
              value={pageUrl}
              className="flex-1 text-xs bg-bg border border-border rounded-xl px-3 py-2 text-text-secondary truncate"
            />
            <button
              onClick={copyUrl}
              className="shrink-0 flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl px-3 py-2 transition-colors"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "コピー済み" : "コピー"}
            </button>
          </div>
        </div>

        {/* 投稿ボタン */}
        <Link
          href={`/box/${id}/post`}
          className="flex items-center justify-center gap-2 w-full bg-primary hover:bg-primary-hover text-white font-semibold rounded-2xl py-3 text-sm transition-colors mb-6"
        >
          <Music size={15} />
          曲を届ける
        </Link>

        {/* 投稿一覧 */}
        {submissions.length === 0 ? (
          <div className="text-center py-16 text-text-muted text-sm">
            まだ投稿がありません
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {tracksLoading && (
              <p className="text-xs text-text-muted text-center py-2">
                楽曲情報を読み込み中...
              </p>
            )}
            {submissions.map((sub) => (
              <SubmissionCard
                key={sub.id}
                submission={sub}
                track={trackMap[sub.trackId]}
                boxId={id}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
