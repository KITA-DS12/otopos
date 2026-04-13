"use client";

import { useState, useEffect } from "react";
import type { ItunesTrack } from "@/types";

type LookupMap = Record<string, ItunesTrack>;

// trackId の配列をまとめて iTunes Lookup API でブラウザから直接取得し Map で返す
export function useItunesLookup(trackIds: string[]) {
  const [data, setData] = useState<LookupMap>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unique = [...new Set(trackIds)].filter(Boolean);
    if (unique.length === 0) return;

    setLoading(true);
    fetch(
      `https://itunes.apple.com/lookup?id=${unique.join(",")}&entity=song&country=JP&lang=ja_jp`
    )
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((json) => {
        const map: LookupMap = {};
        for (const item of json.results ?? []) {
          if (item.wrapperType === "track") {
            map[String(item.trackId)] = item as ItunesTrack;
          }
        }
        setData(map);
      })
      .catch(() => {
        // 失敗時はアートワークなしで表示を続ける（ローディングは解除）
      })
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackIds.join(",")]);

  return { data, loading };
}
