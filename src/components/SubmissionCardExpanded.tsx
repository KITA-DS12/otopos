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

            {/* 投稿者コメント（吹き出し風） */}
            {submission.comment && (
              <div className="mt-2">
                <p className="text-xs text-text-muted mb-0.5">{submission.nickname}</p>
                <p className="text-sm text-text-primary leading-relaxed line-clamp-3">
                  「{submission.comment}」
                </p>
              </div>
            )}
            {!submission.comment && (
              <p className="text-xs text-text-muted mt-2">{submission.nickname}</p>
            )}
          </div>
        </div>
      </Link>

      {/* Apple Music プレビュー */}
      {track?.trackViewUrl && (
        <div className="px-4 pb-4">
          <AppleMusicEmbed trackViewUrl={track.trackViewUrl} />
        </div>
      )}

      {/* オーナーの返信 */}
      {submission.reply && (
        <div className="mx-4 mb-4 pl-3 border-l-2 border-primary/30">
          <p className="text-xs text-primary font-medium mb-0.5">
            {ownerName ?? "オーナー"}からの返信
          </p>
          <p className="text-sm text-text-primary leading-relaxed">
            {submission.reply.comment}
          </p>
        </div>
      )}
    </div>
  );
}
