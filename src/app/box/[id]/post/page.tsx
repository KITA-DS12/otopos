"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Search, ArrowLeft, Music, ChevronRight, AlertCircle } from "lucide-react";
import Header from "@/components/Header";
import type { ItunesTrack, Box } from "@/types";
import { DEFAULT_BOX_TITLE } from "@/lib/constants";

const NICKNAME_KEY = "otopost_nickname";

export default function PostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [box, setBox] = useState<Box | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ItunesTrack[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<ItunesTrack | null>(null);
  const [comment, setComment] = useState("");
  const [nickname, setNickname] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/v1/boxes/${id}`)
      .then((r) => r.json())
      .then(setBox);
    const saved = localStorage.getItem(NICKNAME_KEY);
    if (saved) setNickname(saved);
  }, [id]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setResults([]);
    try {
      const params = new URLSearchParams({
        term: query.trim(),
        media: "music",
        entity: "song",
        country: "JP",
        lang: "ja_jp",
        limit: "50",
      });
      const res = await fetch(
        `https://itunes.apple.com/search?${params.toString()}`
      );
      const json = await res.json();
      setResults(json.results ?? []);
    } finally {
      setSearching(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setError("");

    const finalNickname = nickname.trim() || "匿名";
    localStorage.setItem(NICKNAME_KEY, finalNickname);

    try {
      const res = await fetch(`/api/v1/boxes/${id}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trackId: String(selected.trackId),
          trackName: selected.trackName,
          artistName: selected.artistName,
          comment: comment.trim(),
          nickname: finalNickname,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "エラーが発生しました");
      const params = new URLSearchParams({
        track: selected.trackName,
        artist: selected.artistName,
        artwork: selected.artworkUrl100,
      });
      router.push(`/box/${id}/post/done?${params.toString()}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
        <Link
          href={`/box/${id}`}
          className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft size={14} />
          箱に戻る
        </Link>

        {box && (
          <div className="bg-primary-light border border-primary/20 rounded-2xl px-4 py-3 mb-6">
            <p className="text-xs text-primary font-medium mb-0.5">お題</p>
            <p className="text-sm text-text-primary font-semibold">
              {box.title || DEFAULT_BOX_TITLE}
            </p>
          </div>
        )}

        {/* 楽曲検索 */}
        {!selected ? (
          <div>
            <h1 className="font-bold text-text-primary mb-4">曲を探す</h1>
            <form onSubmit={handleSearch} className="flex gap-2 mb-4">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="曲名・アーティスト名で検索"
                className="flex-1 border border-border rounded-xl px-3 py-2.5 text-sm bg-surface placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
              />
              <button
                type="submit"
                disabled={searching || !query.trim()}
                className="shrink-0 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white rounded-xl px-4 py-2.5 transition-colors"
              >
                <Search size={16} />
              </button>
            </form>

            {searching && (
              <p className="text-sm text-text-muted text-center py-8">
                検索中...
              </p>
            )}

            {results.length > 0 && (
              <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto pr-1">
                <p className="text-xs text-text-muted text-right px-1">
                  検索結果は{" "}
                  <a
                    href="https://www.apple.com/music/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-text-primary"
                  >
                    Apple Music
                  </a>{" "}
                  提供
                </p>
                {results.map((track) => (
                  <button
                    key={track.trackId}
                    onClick={() => setSelected(track)}
                    className="flex items-center gap-3 bg-surface border border-border rounded-2xl p-3 hover:border-primary/40 transition-colors text-left w-full"
                  >
                    <Image
                      src={track.artworkUrl100}
                      alt={track.trackName}
                      width={48}
                      height={48}
                      className="rounded-lg shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-text-primary truncate">
                        {track.trackName}
                      </p>
                      <p className="text-xs text-text-secondary truncate">
                        {track.artistName}
                      </p>
                      <p className="text-xs text-text-muted truncate">
                        {track.collectionName}
                      </p>
                    </div>
                    <ChevronRight size={16} className="text-text-muted shrink-0" />
                  </button>
                ))}
              </div>
            )}

            {!searching && results.length === 0 && query && (
              <p className="text-sm text-text-muted text-center py-8">
                見つかりませんでした
              </p>
            )}
          </div>
        ) : (
          /* 投稿フォーム */
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <h1 className="font-bold text-text-primary">この曲を届ける</h1>

            {/* 選択した曲 */}
            <div className="flex items-center gap-3 bg-surface border border-border rounded-2xl p-3">
              <Image
                src={selected.artworkUrl100.replace("100x100", "300x300")}
                alt={selected.trackName}
                width={56}
                height={56}
                className="rounded-xl shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-primary truncate">
                  {selected.trackName}
                </p>
                <p className="text-xs text-text-secondary truncate">
                  {selected.artistName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-xs text-text-muted hover:text-text-primary transition-colors shrink-0"
              >
                変更
              </button>
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">
                一言
                <span className="text-text-muted ml-1">（任意）</span>
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={300}
                rows={3}
                placeholder="この曲の好きなところや思い出など..."
                className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-surface placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors resize-none"
              />
              <p className="text-xs text-text-muted text-right mt-0.5">
                {comment.length}/300
              </p>
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">
                ニックネーム
                <span className="text-text-muted ml-1">（任意）</span>
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                maxLength={50}
                placeholder="匿名"
                className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-surface placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2">
                <AlertCircle size={14} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-semibold rounded-xl py-2.5 text-sm transition-colors"
            >
              <Music size={15} />
              {submitting ? "送信中..." : "届ける"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
