"use client";

import Image from "next/image";
import Link from "next/link";
import { MessageSquare, Trash2 } from "lucide-react";
import AppleMusicEmbed from "@/components/AppleMusicEmbed";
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
  onReplyClick?: () => void;
  onDeleteClick?: () => void;
};

export default function SubmissionCardExpanded({ submission, track, boxId, ownerName, onReplyClick, onDeleteClick }: Props) {
  const artworkUrl = track?.artworkUrl100.replace("100x100", "600x600");
  const hasActions = onReplyClick || onDeleteClick;

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden">
      {/* ジャケット + 曲情報 */}
      <Link href={`/box/${boxId}/submissions/${submission.id}`} className="block p-4 hover:bg-bg transition-colors">
        <div className="flex justify-end mb-1">
          <p className="text-[11px] text-text-muted">{formatDate(submission.createdAt)}</p>
        </div>
        <div className="flex gap-3 items-start">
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

      {/* Apple Music プレビュー（埋め込み） */}
      {track?.trackViewUrl && (
        <div className="px-4 pb-4">
          <AppleMusicEmbed trackViewUrl={track.trackViewUrl} />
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

      {/* アクション行 */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-border/50">
        {/* 左: オーナー操作 */}
        <div className="flex items-center gap-3">
          {hasActions && onReplyClick && (
            <button
              onClick={onReplyClick}
              className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-primary transition-colors py-2"
            >
              <MessageSquare size={13} />
              {submission.reply ? "返信を編集" : "返信する"}
            </button>
          )}
          {hasActions && onDeleteClick && (
            <button
              onClick={onDeleteClick}
              className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-red-500 transition-colors py-2"
            >
              <Trash2 size={13} />
              投稿を削除
            </button>
          )}
        </div>

        {/* 右: iTunes attribution + Apple Music バッジ */}
        {track && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-text-muted">provided courtesy of iTunes</span>
            {track.trackViewUrl && (
              <a
                href={track.trackViewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 w-7 h-7 rounded-lg overflow-hidden transition-opacity hover:opacity-80"
                aria-label="Listen on Apple Music"
              >
                <Image
                  src="/apple-music-icon.svg"
                  alt="Apple Music"
                  width={28}
                  height={28}
                  className="w-full h-full"
                />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
