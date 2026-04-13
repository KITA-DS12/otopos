"use client";

import Image from "next/image";
import Link from "next/link";
import AppleMusicEmbed from "@/components/AppleMusicEmbed";
import type { StoredSubmission, ItunesTrack } from "@/types";

type Props = {
  submission: StoredSubmission;
  track: ItunesTrack | undefined;
  boxId: string;
  ownerName?: string;
};

export default function SubmissionCardExpanded({ submission, track, boxId, ownerName }: Props) {
  const artworkUrl = track?.artworkUrl100.replace("100x100", "600x600");

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden">
      {/* ジャケット + 曲情報 */}
      <Link href={`/box/${boxId}/submissions/${submission.id}`} className="block p-4 hover:bg-bg transition-colors">
        <div className="flex gap-3 items-center">
          <div className="shrink-0 w-16 h-16 rounded-xl overflow-hidden bg-border">
            {artworkUrl ? (
              <Image
                src={artworkUrl}
                alt={submission.trackName}
                width={64}
                height={64}
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="w-full h-full bg-border" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-text-primary truncate">{submission.trackName}</p>
            <p className="text-sm text-text-secondary truncate mt-0.5">{submission.artistName}</p>

            {/* 投稿者コメント */}
            {submission.comment && (
              <div className="mt-2 bg-bg rounded-xl px-3 py-2">
                <p className="text-sm text-text-primary leading-relaxed line-clamp-3">
                  {submission.comment}
                </p>
              </div>
            )}
            <p className="text-xs text-text-muted mt-1.5">by {submission.nickname}</p>
          </div>
        </div>
      </Link>

      {/* Apple Music プレビュー */}
      {track?.trackViewUrl && (
        <div className="px-4 pb-4">
          <AppleMusicEmbed trackViewUrl={track.trackViewUrl} />
          {/* Apple Music バッジ（利用規約必須） */}
          <a
            href={track.trackViewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center mt-2"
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
        <div className="mx-4 mb-4 pl-3 border-l-2 border-primary/30">
          <p className="text-xs text-primary font-medium mb-0.5">
            {ownerName ?? "匿名"}（オーナー）からの返信
          </p>
          <p className="text-sm text-text-primary leading-relaxed">
            {submission.reply.comment}
          </p>
        </div>
      )}
    </div>
  );
}
