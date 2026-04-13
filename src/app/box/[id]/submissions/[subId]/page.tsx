"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import AppleMusicEmbed from "@/components/AppleMusicEmbed";
import type { StoredSubmission, ItunesTrack } from "@/types";

export default function SubmissionDetailPage() {
  const { id, subId } = useParams<{ id: string; subId: string }>();

  const [submission, setSubmission] = useState<StoredSubmission | null>(null);
  const [track, setTrack] = useState<ItunesTrack | null>(null);
  const [ownerName, setOwnerName] = useState<string>("匿名");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/v1/boxes/${id}`).then((r) => r.json()),
      fetch(`/api/v1/boxes/${id}/submissions`).then((r) => r.json()),
    ]).then(async ([boxData, json]) => {
      setOwnerName(boxData.ownerName ?? "匿名");
        const found = (json.submissions as StoredSubmission[]).find(
          (s) => s.id === subId
        );
        if (!found) return;
        setSubmission(found);

        // iTunes Lookup で最新メタデータを取得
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
        <div className="flex-1 flex items-center justify-center text-text-muted text-sm">
          読み込み中...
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

  const artworkUrl = track?.artworkUrl100.replace("100x100", "600x600");

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
        <Link
          href={`/box/${id}`}
          className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-6 transition-colors"
        >
          <ArrowLeft size={14} />
          箱に戻る
        </Link>

        {/* 楽曲情報 */}
        <div className="bg-surface border border-border rounded-2xl p-5 mb-4">
          <div className="flex gap-4">
            <div className="shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-border">
              {artworkUrl && (
                <Image
                  src={artworkUrl}
                  alt={submission.trackName}
                  width={80}
                  height={80}
                  className="object-cover w-full h-full"
                />
              )}
            </div>
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <p className="font-bold text-text-primary leading-snug">
                {submission.trackName}
              </p>
              <p className="text-sm text-text-secondary mt-0.5">
                {submission.artistName}
              </p>
              {track && (
                <p className="text-xs text-text-muted mt-0.5">
                  {track.collectionName}
                </p>
              )}
            </div>
          </div>

          {/* コメント */}
          <div className="mt-4 pt-4 border-t border-border">
            {submission.comment && (
              <div className="bg-bg rounded-xl px-3 py-2.5 mb-2">
                <p className="text-sm text-text-primary leading-relaxed">
                  {submission.comment}
                </p>
              </div>
            )}
            <p className="text-xs text-text-muted">by {submission.nickname}</p>
          </div>
        </div>

        {/* Apple Music embed プレイヤー */}
        {track?.trackViewUrl && (
          <div className="mb-4">
            <AppleMusicEmbed trackViewUrl={track.trackViewUrl} />
            {/* Apple Music バッジ（利用規約必須） */}
            <a
              href={track.trackViewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center mt-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/apple-music-badge.svg"
                alt="Listen on Apple Music"
                height={32}
                className="h-8"
              />
            </a>
          </div>
        )}

        {/* オーナーの返信 */}
        {submission.reply && (
          <div className="bg-primary-light border border-primary/20 rounded-2xl p-4">
            <p className="text-xs text-primary font-semibold mb-1.5">
              {ownerName}（オーナー）からの返信
            </p>
            <p className="text-sm text-text-primary leading-relaxed">
              {submission.reply.comment}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
