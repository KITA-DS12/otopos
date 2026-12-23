import { Redis } from "@upstash/redis";

const REQUEST_TIMEOUT_MS = 1000;

// Redis は任意。URL とトークンの両方が設定されているときだけ使う。
// 未設定なら null を返し、呼び出し側はメモリ内の処理に切り替える。
export function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  return new Redis({
    url,
    token,
    // SDK の既定（再試行5回）では障害時に数秒待たされるため、早めに諦める
    retry: { retries: 1, backoff: () => 100 },
    signal: () => AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}
