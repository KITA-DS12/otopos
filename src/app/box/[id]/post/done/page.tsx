"use client";

import { useParams, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Music } from "lucide-react";

export default function DonePage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const trackName = searchParams.get("track") ?? "";
  const artistName = searchParams.get("artist") ?? "";
  const artworkUrl = searchParams.get("artwork") ?? "";
  const artworkUrl300 = artworkUrl.replace("100x100", "300x300");

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-bg">
      <div className="w-full max-w-sm flex flex-col items-center text-center">
        {/* 完了メッセージ */}
        <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center mb-4">
          <Music size={20} className="text-primary" />
        </div>
        <h1 className="font-bold text-xl text-text-primary mb-8">届けました！</h1>

        {/* 届けた曲 */}
        {artworkUrl300 && (
          <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-md mb-4">
            <Image
              src={artworkUrl300}
              alt={trackName}
              width={96}
              height={96}
              className="object-cover w-full h-full"
            />
          </div>
        )}
        <p className="font-semibold text-text-primary mb-0.5">{trackName}</p>
        <p className="text-sm text-text-muted mb-10">{artistName}</p>

        <Link
          href={`/box/${id}`}
          className="w-full bg-primary hover:bg-primary-hover text-white font-semibold rounded-xl py-2.5 text-sm transition-colors text-center"
        >
          お題ページに戻る
        </Link>
      </div>
    </div>
  );
}
