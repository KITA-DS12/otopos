// シンプルなインメモリレート制限
// サーバーレス環境では完全ではないが、単一インスタンス内での連打を防ぐ

const map = new Map<string, { count: number; resetAt: number }>();

type Options = {
  limit: number;   // 許可リクエスト数
  windowMs: number; // ウィンドウ幅（ミリ秒）
};

export function checkRateLimit(key: string, { limit, windowMs }: Options): boolean {
  const now = Date.now();
  const entry = map.get(key);

  if (!entry || now > entry.resetAt) {
    map.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= limit) return false;

  entry.count++;
  return true;
}
