"use client";

import { useState, useEffect } from "react";
import type { ItunesTrack } from "@/types";

type LookupMap = Record<string, ItunesTrack>;

// trackId の配列をまとめて iTunes Lookup API で取得し Map で返す
export function useItunesLookup(trackIds: string[]) {
  const [data, setData] = useState<LookupMap>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unique = [...new Set(trackIds)].filter(Boolean);
    if (unique.length === 0) return;

    setLoading(true);
    fetch(`/api/v1/itunes/lookup?ids=${unique.join(",")}`)
      .then((r) => r.json())
      .then((json) => {
        const map: LookupMap = {};
        for (const item of json.results ?? []) {
          if (item.wrapperType === "track") {
            map[String(item.trackId)] = item as ItunesTrack;
          }
        }
        setData(map);
      })
      .finally(() => setLoading(false));
  // trackIds の中身が変わった時だけ再取得する
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackIds.join(",")]);

  return { data, loading };
}
