import { getRedis } from "@/lib/redis";

const TTL = 60 * 60; // 1時間
const PREFIX = "itunes:";

// 検索結果は1件あたり最大50曲と大きいため、メモリ内に置く件数を抑える
const MAX_ENTRIES = 100;

const entries = new Map<string, { value: unknown; expiresAt: number }>();

// Redis があれば全インスタンス共通で、なければインスタンスごとにキャッシュする。
// Redis の障害で曲の検索まで止めないよう、失敗時もメモリ内に切り替える。

export async function getCached<T>(key: string): Promise<T | null> {
  try {
    const redis = getRedis();
    if (redis) return await redis.get<T>(`${PREFIX}${key}`);
  } catch (error) {
    logUnavailable(error);
  }

  const entry = entries.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    entries.delete(key);
    return null;
  }
  return entry.value as T;
}

export async function setCached<T>(key: string, value: T): Promise<void> {
  try {
    const redis = getRedis();
    if (redis) {
      await redis.set(`${PREFIX}${key}`, value, { ex: TTL });
      return;
    }
  } catch (error) {
    logUnavailable(error);
  }

  // 登録し直して末尾に移し、先頭が常に最も古い状態を保つ
  entries.delete(key);
  if (entries.size >= MAX_ENTRIES) {
    const oldestKey = entries.keys().next().value;
    if (oldestKey !== undefined) entries.delete(oldestKey);
  }
  entries.set(key, { value, expiresAt: Date.now() + TTL * 1000 });
}

function logUnavailable(error: unknown) {
  console.error("[itunesCache] redis unavailable, falling back to memory", error);
}
