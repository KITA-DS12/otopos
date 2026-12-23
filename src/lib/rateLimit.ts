import { Ratelimit } from "@upstash/ratelimit";
import { getRedis } from "@/lib/redis";

type Window = `${number} ${"s" | "h"}`;

const WINDOW_UNIT_MS = { s: 1000, h: 60 * 60 * 1000 };

// メモリを使い切らないよう、記録するキーの数に上限を設ける
const MAX_KEYS = 10_000;

type Entry = { timestamps: number[]; expiresAt: number };
const entries = new Map<string, Entry>();

// Redis があれば全インスタンス共通で、なければインスタンスごとに回数を数える。
// 後者は再起動でリセットされ、インスタンス数の分だけ上限が緩くなる。
export async function checkRateLimit(
  key: string,
  limit = 5,
  window: Window = "60 s"
): Promise<boolean> {
  try {
    // インスタンスはリクエスト時に生成（ビルド時に env vars がなくてもクラッシュしない）
    const redis = getRedis();
    if (redis) {
      const ratelimit = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(limit, window),
        prefix: "otopost",
      });
      const { success } = await ratelimit.limit(key);
      return success;
    }
  } catch (error) {
    // Redis の障害で箱の作成や投稿まで止めない
    console.error("[rateLimit] redis unavailable, falling back to memory", error);
  }

  return checkMemoryLimit(key, limit, toMilliseconds(window));
}

function toMilliseconds(window: Window): number {
  const [amount, unit] = window.split(" ") as [string, keyof typeof WINDOW_UNIT_MS];
  return Number(amount) * WINDOW_UNIT_MS[unit];
}

function checkMemoryLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = (entries.get(key)?.timestamps ?? []).filter((t) => now - t < windowMs);
  if (timestamps.length >= limit) return false;

  timestamps.push(now);
  if (!entries.has(key) && entries.size >= MAX_KEYS) removeStaleEntries(now);
  entries.set(key, { timestamps, expiresAt: now + windowMs });
  return true;
}

function removeStaleEntries(now: number) {
  for (const [key, entry] of entries) {
    if (entry.expiresAt <= now) entries.delete(key);
  }
  // 期限切れがなければ、最も古く登録されたキーを手放す
  if (entries.size >= MAX_KEYS) {
    const oldestKey = entries.keys().next().value;
    if (oldestKey !== undefined) entries.delete(oldestKey);
  }
}
