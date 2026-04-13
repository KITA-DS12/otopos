"use client";

import Image from "next/image";
import Link from "next/link";
import type { StoredSubmission, ItunesTrack } from "@/types";

type Props = {
  submission: StoredSubmission;
  track: ItunesTrack | undefined;
  boxId: string;
  ownerName?: string;
};

export default function SubmissionCard({ submission, track, boxId, ownerName }: Props) {
  const artworkUrl = track?.artworkUrl100.replace("100x100", "300x300");

  return (
    <Link
      href={`/box/${boxId}/submissions/${submission.id}`}
      className="block bg-surface border border-border rounded-2xl p-4 hover:border-primary/40 transition-colors"
    >
      <div className="flex gap-3">
        {/* ジャケット */}
        <div className="shrink-0 w-14 h-14 rounded-lg overflow-hidden bg-border">
          {artworkUrl ? (
            <Image
              src={artworkUrl}
              alt={submission.trackName}
              width={56}
              height={56}
              className="object-cover w-full h-full"
            />
          ) : (
            <div className="w-full h-full bg-border" />
          )}
        </div>

        {/* テキスト */}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-text-primary truncate">
            {submission.trackName}
          </p>
          <p className="text-xs text-text-secondary truncate mt-0.5">
            {submission.artistName}
          </p>

          {/* 投稿者コメント（吹き出し風） */}
          {submission.comment && (
            <div className="mt-2">
              <p className="text-xs text-text-muted mb-0.5">{submission.nickname}</p>
              <p className="text-sm text-text-primary leading-relaxed line-clamp-2">
                「{submission.comment}」
              </p>
            </div>
          )}
          {!submission.comment && (
            <p className="text-xs text-text-muted mt-2">{submission.nickname}</p>
          )}
        </div>
      </div>

      {/* オーナーの返信 */}
      {submission.reply && (
        <div className="mt-3 pl-3 border-l-2 border-primary/30">
          <p className="text-xs text-primary font-medium mb-0.5">
            {ownerName ?? "オーナー"}からの返信
          </p>
          <p className="text-sm text-text-primary leading-relaxed line-clamp-3">
            {submission.reply.comment}
          </p>
        </div>
      )}
    </Link>
  );
}
