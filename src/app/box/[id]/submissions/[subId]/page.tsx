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

  const artworkUrl = track?.artworkUrl100.replace("100x100", "600x600")
    ?? submission.trackName; // fallback

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-6">
        <Link
          href={`/box/${id}`}
          className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-6 transition-colors"
        >
          <ArrowLeft size={14} />
          箱に戻る
        </Link>

        {/* アートワーク + 楽曲情報 */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-48 h-48 rounded-2xl overflow-hidden shadow-lg bg-border mb-4 shrink-0">
            {track?.artworkUrl100 && (
              <Image
                src={track.artworkUrl100.replace("100x100", "600x600")}
                alt={submission.trackName}
                width={192}
                height={192}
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

        {/* 投稿者のコメント */}
        <div className="mb-6">
          {submission.comment && (
            <div className="bg-surface border border-border rounded-2xl px-4 py-3 mb-2">
              <p className="text-sm text-text-primary leading-relaxed">
                {submission.comment}
              </p>
            </div>
          )}
          <p className="text-xs text-text-muted text-center">
            by {submission.nickname}
          </p>
        </div>

        {/* Apple Music embed */}
        {track?.trackViewUrl && (
          <div className="mb-6">
            <AppleMusicEmbed trackViewUrl={track.trackViewUrl} />
            <a
              href={track.trackViewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center mt-3"
            >
              <div className="bg-black rounded-xl px-4 py-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/apple-music-badge.svg"
                  alt="Listen on Apple Music"
                  className="h-5"
                />
              </div>
            </a>
          </div>
        )}

        {/* オーナーの返信 */}
        {submission.reply && (
          <div className="bg-primary-light border border-primary/20 rounded-2xl px-4 py-3">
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
