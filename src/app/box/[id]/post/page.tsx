"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Search, ArrowLeft, Music, X, AlertCircle, ChevronRight, Plus } from "lucide-react";
import Header from "@/components/Header";
import type { ItunesTrack, Box } from "@/types";
import { readApiResponse } from "@/lib/apiResponse";
import { DEFAULT_BOX_TITLE } from "@/lib/constants";
import { fetchWithJSONP } from "@/lib/itunesJsonp";
import { trackEvent } from "@/lib/analytics";

const NICKNAME_KEY = "otopost_nickname";

export default function PostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [box, setBox] = useState<Box | null>(null);
  const [selected, setSelected] = useState<ItunesTrack | null>(null);
  const [comment, setComment] = useState("");
  const [nickname, setNickname] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // 検索オーバーレイ
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ItunesTrack[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [boxNotFound, setBoxNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/v1/boxes/${id}`).then(async (r) => {
      if (!r.ok) { setBoxNotFound(true); return; }
      setBox(await r.json());
    });
    const saved = localStorage.getItem(NICKNAME_KEY);
    if (saved) setNickname(saved);
  }, [id]);

  // オーバーレイを開いたら検索欄にフォーカス
  useEffect(() => {
    if (overlayOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    } else {
      setQuery("");
      setResults([]);
      setSearchError(false);
    }
  }, [overlayOpen]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setResults([]);
    setSearchError(false);
    try {
      const params = new URLSearchParams({
        term: query.trim(),
        media: "music",
        entity: "song",
        country: "JP",
        lang: "ja_jp",
        limit: "50",
      });
      let json: { results?: ItunesTrack[] };
      try {
        json = await fetchWithJSONP<{ results?: ItunesTrack[] }>(
          `https://itunes.apple.com/search?${params.toString()}`
        );
      } catch (jsonpErr) {
        // JSONP 失敗時はサーバーサイドプロキシ経由で再試行
        console.warn("[iTunes] JSONP failed, falling back to proxy", jsonpErr);
        const res = await fetch(`/api/v1/itunes/search?term=${encodeURIComponent(query.trim())}`);
        if (!res.ok) throw new Error("proxy error");
        json = await res.json();
        console.info("[iTunes] proxy fallback succeeded (search)");
      }
      setResults(json.results ?? []);
      trackEvent("song_search");
    } catch {
      setSearchError(true);
    } finally {
      setSearching(false);
    }
  }

  function selectTrack(track: ItunesTrack) {
    setSelected(track);
    setOverlayOpen(false);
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
      await readApiResponse<{ id: string }>(res);
      trackEvent("submit_song");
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

  if (boxNotFound) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
          <p className="text-text-primary font-semibold mb-1">この箱は存在しません</p>
          <p className="text-sm text-text-muted mb-6">削除されたか、URLが間違っている可能性があります。</p>
          <Link
            href="/"
            className="bg-primary hover:bg-primary-hover text-white font-semibold rounded-xl px-6 py-2.5 text-sm transition-colors"
          >
            トップへ戻る
          </Link>
        </main>
      </div>
    );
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
          お題ページに戻る
        </Link>

        <div className="mb-6">
          <img
            src={`/box/${id}/opengraph-image`}
            alt={box?.title || DEFAULT_BOX_TITLE}
            className="w-full rounded-2xl shadow-sm mb-2"
          />
          {box?.ownerName && (
            <p className="text-sm text-text-secondary px-1 text-right">by {box.ownerName}</p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <h1 className="font-bold text-text-primary">曲を投稿する</h1>

          {/* 曲選択エリア */}
          {selected ? (
            <div className="flex items-center gap-3 bg-surface border border-border rounded-2xl p-3">
              <Image
                src={selected.artworkUrl100.replace("100x100", "300x300")}
                alt={selected.trackName}
                width={56}
                height={56}
                className="rounded-xl shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-primary truncate">{selected.trackName}</p>
                <p className="text-xs text-text-secondary truncate">{selected.artistName}</p>
              </div>
              <button
                type="button"
                onClick={() => setOverlayOpen(true)}
                className="text-xs text-text-muted hover:text-text-primary transition-colors shrink-0"
              >
                変更
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setOverlayOpen(true)}
              className="flex items-center gap-3 w-full border-2 border-dashed border-border hover:border-primary/50 rounded-2xl p-4 transition-colors text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-light flex items-center justify-center shrink-0">
                <Plus size={18} className="text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">曲を選ぶ</p>
                <p className="text-xs text-text-muted mt-0.5">曲名・アーティスト名で検索</p>
              </div>
            </button>
          )}

          {/* コメント */}
          <div>
            <label className="block text-sm text-text-secondary mb-1">
              一言<span className="text-text-muted ml-1">（任意）</span>
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={300}
              rows={3}
              placeholder="この曲の好きなところや思い出など..."
              className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-surface placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors resize-none"
            />
            <p className="text-xs text-text-muted text-right mt-0.5">{comment.length}/300</p>
          </div>

          {/* ニックネーム */}
          <div>
            <label className="block text-sm text-text-secondary mb-1">
              ニックネーム<span className="text-text-muted ml-1">（任意）</span>
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={50}
              placeholder="匿名"
              className="w-full border border-border rounded-xl px-3 py-2.5 text-sm bg-surface placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
            />
            <p className="text-xs text-text-muted text-right mt-0.5">{nickname.length}/50</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !selected}
            className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-semibold rounded-xl py-2.5 text-sm transition-colors"
          >
            <Music size={15} />
            {submitting ? "送信中..." : "届ける"}
          </button>
        </form>
      </main>

      {/* 検索モーダル（ボトムシート） */}
      {overlayOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          {/* 背景 */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOverlayOpen(false)}
          />

          {/* シート */}
          <div className="relative bg-surface rounded-t-3xl flex flex-col h-[78dvh] shadow-2xl">
            {/* ドラッグハンドル */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-border" />
            </div>

            {/* 検索ヘッダー */}
            <div className="flex items-center gap-2 px-4 pb-3 pt-2">
              <form onSubmit={handleSearch} className="flex-1 flex gap-2">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="曲名・アーティスト名で検索"
                  className="flex-1 border border-border rounded-xl px-3 py-2 text-sm bg-bg placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
                />
                <button
                  type="submit"
                  disabled={searching || !query.trim()}
                  className="shrink-0 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white rounded-xl px-4 py-2 transition-colors"
                >
                  <Search size={16} />
                </button>
              </form>
              <button
                onClick={() => setOverlayOpen(false)}
                className="shrink-0 p-2 rounded-xl hover:bg-bg transition-colors text-text-secondary"
              >
                <X size={18} />
              </button>
            </div>

            {/* 検索結果 */}
            <div className="flex-1 overflow-y-auto px-4 pb-8">
              {searching && (
                <p className="text-sm text-text-muted text-center py-10">検索中...</p>
              )}
              {!searching && searchError && (
                <p className="text-sm text-text-muted text-center py-10">検索できませんでした。時間をおいて再試行してください。</p>
              )}
              {!searching && !searchError && results.length === 0 && query && (
                <p className="text-sm text-text-muted text-center py-10">見つかりませんでした</p>
              )}
              {!searching && !searchError && results.length === 0 && !query && (
                <p className="text-sm text-text-muted text-center py-10">曲名やアーティスト名を入力してください</p>
              )}
              {results.length > 0 && (
                <div className="flex flex-col gap-2">
                  <p className="text-xs text-text-muted text-right px-1 mb-1">
                    provided courtesy of{" "}
                    <a href="https://www.apple.com/music/" target="_blank" rel="noopener noreferrer" className="underline">
                      iTunes
                    </a>
                  </p>
                  {results.map((track) => (
                    <button
                      key={track.trackId}
                      onClick={() => selectTrack(track)}
                      className="flex items-center gap-3 bg-bg border border-border rounded-2xl p-3 hover:border-primary/40 transition-colors text-left w-full"
                    >
                      <Image
                        src={track.artworkUrl100}
                        alt={track.trackName}
                        width={48}
                        height={48}
                        className="rounded-lg shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary truncate">{track.trackName}</p>
                        <p className="text-xs text-text-secondary truncate">{track.artistName}</p>
                        <p className="text-xs text-text-muted truncate">{track.collectionName}</p>
                      </div>
                      <ChevronRight size={16} className="text-text-muted shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
