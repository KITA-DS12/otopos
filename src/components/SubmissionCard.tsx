"use client";

import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import type { StoredSubmission, ItunesTrack } from "@/types";

type Props = {
  submission: StoredSubmission;
  track: ItunesTrack | undefined;
  boxId: string;
};

export default function SubmissionCard({ submission, track, boxId }: Props) {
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

          {submission.comment && (
            <p className="text-sm text-text-primary mt-2 line-clamp-2">
              {submission.comment}
            </p>
          )}

          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-text-muted">{submission.nickname}</span>
            {submission.reply && (
              <span className="flex items-center gap-1 text-xs text-primary font-medium">
                <MessageCircle size={12} />
                返信あり
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
