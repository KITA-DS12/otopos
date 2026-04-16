"use client";

import { useState, useEffect } from "react";
import type { ItunesTrack } from "@/types";
import { fetchWithJSONP } from "@/lib/itunesJsonp";

type LookupMap = Record<string, ItunesTrack>;

const CHUNK_SIZE = 200;

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

// trackId の配列をまとめて iTunes Lookup API でブラウザから直接取得し Map で返す
// 200件超の場合はチャンク分割して複数リクエストを並列実行
export function useItunesLookup(trackIds: string[]) {
  const [data, setData] = useState<LookupMap>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unique = [...new Set(trackIds)].filter(Boolean);
    if (unique.length === 0) return;

    setLoading(true);
    const chunks = chunkArray(unique, CHUNK_SIZE);

    Promise.all(
      chunks.map(async (chunk) => {
        const ids = chunk.join(",");
        try {
          const json = await fetchWithJSONP<{ results?: (ItunesTrack & { wrapperType?: string })[] }>(
            `https://itunes.apple.com/lookup?id=${ids}&entity=song&country=JP&lang=ja_jp`
          );
          return json.results ?? [];
        } catch (jsonpErr) {
          // JSONP 失敗時はサーバーサイドプロキシ経由で再試行
          console.warn("[iTunes] JSONP failed, falling back to proxy", jsonpErr);
          try {
            const res = await fetch(`/api/v1/itunes/lookup?id=${encodeURIComponent(ids)}`);
            if (!res.ok) return [];
            const json: { results?: (ItunesTrack & { wrapperType?: string })[] } = await res.json();
            console.info("[iTunes] proxy fallback succeeded (lookup)");
            return json.results ?? [];
          } catch {
            return [];
          }
        }
      })
    )
      .then((results) => {
        const map: LookupMap = {};
        for (const items of results) {
          for (const item of items) {
            if (item.wrapperType === "track") {
              map[String(item.trackId)] = item as ItunesTrack;
            }
          }
        }
        setData(map);
      })
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackIds.join(",")]);

  return { data, loading };
}
