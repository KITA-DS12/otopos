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
      chunks.map((chunk) =>
        fetchWithJSONP<{ results?: (ItunesTrack & { wrapperType?: string })[] }>(
          `https://itunes.apple.com/lookup?id=${chunk.join(",")}&entity=song&country=JP&lang=ja_jp`
        )
          .then((json) => json.results ?? [])
          .catch(() => [])
      )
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
