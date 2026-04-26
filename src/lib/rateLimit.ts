import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Upstash Redis を使ったレート制限
// インスタンスはリクエスト時に生成（ビルド時に env vars がなくてもクラッシュしない）

export async function checkRateLimit(
  key: string,
  limit = 5,
  window = "60 s"
): Promise<boolean> {
  const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });

  const ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(
      limit,
      window as Parameters<typeof Ratelimit.slidingWindow>[1]
    ),
    prefix: "otopost",
  });

  const { success } = await ratelimit.limit(key);
  return success;
}
