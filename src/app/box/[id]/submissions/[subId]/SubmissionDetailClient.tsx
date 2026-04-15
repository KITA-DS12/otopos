"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Music } from "lucide-react";
import Header from "@/components/Header";
import LoadingSpinner from "@/components/LoadingSpinner";
import AppleMusicEmbed from "@/components/AppleMusicEmbed";
import type { StoredSubmission, ItunesTrack } from "@/types";
import { DEFAULT_BOX_TITLE } from "@/lib/constants";

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function SubmissionDetailClient() {
  const { id, subId } = useParams<{ id: string; subId: string }>();

  const [submission, setSubmission] = useState<StoredSubmission | null>(null);
  const [track, setTrack] = useState<ItunesTrack | null>(null);
  const [ownerName, setOwnerName] = useState<string>("匿名");
  const [boxTitle, setBoxTitle] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/v1/boxes/${id}`).then((r) => r.json()),
      fetch(`/api/v1/boxes/${id}/submissions`).then((r) => r.json()),
    ]).then(async ([boxData, json]) => {
      setOwnerName(boxData.ownerName ?? "匿名");
      setBoxTitle(boxData.title || DEFAULT_BOX_TITLE);
      const found = (json.submissions as StoredSubmission[]).find(
        (s) => s.id === subId
      );
      if (!found) return;
      setSubmission(found);

      const lookupRes = await fetch(
        `https://itunes.apple.com/lookup?id=${found.trackId}&entity=song&country=JP&lang=ja_jp`
      );
      const lookupJson = await lookupRes.json();
      const item = lookupJson.results?.find(
        (r: ItunesTrack) => String(r.trackId) === found.trackId
      );
      if (item) setTrack(item);
    })
    .finally(() => setLoading(false));
  }, [id, subId]);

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
          箱に戻る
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
            /* Preview あり: embed を先頭に配置 */
            <AppleMusicEmbed trackViewUrl={track.trackViewUrl} />
          ) : (
            /* Preview なし: アートワーク + 楽曲情報 */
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
            <p className="text-xs text-text-muted text-right">
              by {submission.nickname} · {formatDate(submission.createdAt)}
            </p>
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

        {/* X シェア */}
        {submission && (
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
              `${submission.trackName} / ${submission.artistName}\n#おとぽすと`
            )}&url=${encodeURIComponent(
              typeof window !== "undefined" ? window.location.href : ""
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full bg-[#000] hover:bg-[#111] text-white rounded-2xl py-3 text-sm font-semibold transition-colors mb-3"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            Xでシェアする
          </a>
        )}

        {/* 回答 CTA */}
        <Link
          href={`/box/${id}/post`}
          className="group flex items-center justify-between w-full bg-primary hover:bg-primary-hover text-white rounded-2xl px-5 py-5 shadow-md transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Music size={18} />
            </div>
            <div className="text-left">
              <p className="font-bold text-base leading-snug">あなたも回答する</p>
              <p className="text-xs text-white/75 mt-0.5">あなたのおすすめ曲を教えよう</p>
            </div>
          </div>
          <ArrowLeft size={18} className="shrink-0 opacity-70 rotate-180 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </main>
    </div>
  );
}
