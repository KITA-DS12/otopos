import { Redis } from "@upstash/redis";

const TTL = 60 * 60; // 1時間
const PREFIX = "itunes:";

function getRedis() {
  return new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
}

export async function getCached<T>(key: string): Promise<T | null> {
  const redis = getRedis();
  return redis.get<T>(`${PREFIX}${key}`);
}

export async function setCached<T>(key: string, value: T): Promise<void> {
  const redis = getRedis();
  await redis.set(`${PREFIX}${key}`, value, { ex: TTL });
}
