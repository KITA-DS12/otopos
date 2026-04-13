"use client";

import Image from "next/image";
import Link from "next/link";
import type { StoredSubmission, ItunesTrack } from "@/types";

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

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
      <div className="flex justify-end mb-1">
        <p className="text-[11px] text-text-muted">{formatDate(submission.createdAt)}</p>
      </div>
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

          {/* 投稿者コメント */}
          {submission.comment && (
            <div className="mt-2 bg-bg rounded-xl px-3 py-2">
              <p className="text-sm text-text-primary leading-relaxed line-clamp-2">
                {submission.comment}
              </p>
            </div>
          )}
          <p className="text-xs text-text-muted mt-1.5">by {submission.nickname}</p>
        </div>
      </div>

      {/* オーナーの返信 */}
      {submission.reply && (
        <div className="mt-3 pl-3 border-l-2 border-primary/30">
          <p className="text-xs text-primary font-medium mb-0.5">
            {ownerName ?? "匿名"}（オーナー）からの返信
          </p>
          <p className="text-sm text-text-primary leading-relaxed line-clamp-3">
            {submission.reply.comment}
          </p>
        </div>
      )}
    </Link>
  );
}
