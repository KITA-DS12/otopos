import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// limit: 許可件数、window: "60 s" / "1 h" など Upstash の Duration 形式
export async function checkRateLimit(
  key: string,
  limit = 5,
  window = "60 s"
): Promise<boolean> {
  const ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, window as Parameters<typeof Ratelimit.slidingWindow>[1]),
    prefix: "otopost",
  });
  const { success } = await ratelimit.limit(key);
  return success;
}
