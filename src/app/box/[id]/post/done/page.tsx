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
        {/* アートワーク */}
        {artworkUrl300 && (
          <div className="w-28 h-28 rounded-2xl overflow-hidden shadow-md mb-5">
            <Image
              src={artworkUrl300}
              alt={trackName}
              width={112}
              height={112}
              className="object-cover w-full h-full"
            />
          </div>
        )}

        <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center mb-3">
          <Music size={20} className="text-primary" />
        </div>
        <h1 className="font-bold text-xl text-text-primary mb-1">届けました！</h1>
        <p className="text-sm text-text-secondary mb-0.5">{trackName}</p>
        <p className="text-xs text-text-muted mb-8">{artistName}</p>

        <Link
          href={`/box/${id}`}
          className="w-full bg-primary hover:bg-primary-hover text-white font-semibold rounded-xl py-2.5 text-sm transition-colors text-center"
        >
          箱に戻る
        </Link>
      </div>
    </div>
  );
}
