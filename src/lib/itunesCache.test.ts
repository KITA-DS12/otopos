import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// メモリ内のキャッシュはモジュールに保持されるため、テストごとに読み込み直す
async function loadCache() {
  vi.resetModules();
  return import("./itunesCache");
}

beforeEach(() => {
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Redis 未設定のとき", () => {
  it("保存した値を1時間だけ返す", async () => {
    vi.useFakeTimers();
    const { getCached, setCached } = await loadCache();

    expect(await getCached("k")).toBeNull();
    await setCached("k", { results: [1] });
    vi.advanceTimersByTime(60 * 60 * 1000 - 1);
    expect(await getCached("k")).toEqual({ results: [1] });
    vi.advanceTimersByTime(1);
    expect(await getCached("k")).toBeNull();
  }, 1000);

  it("上限の100件を超えたら古いものから捨てる", async () => {
    const { getCached, setCached } = await loadCache();

    for (let i = 0; i <= 100; i++) await setCached(`k${i}`, i);

    expect(await getCached("k0")).toBeNull();
    expect(await getCached("k1")).toBe(1);
    expect(await getCached("k100")).toBe(100);
  }, 1000);
});

describe("Redis 設定済みのとき", () => {
  beforeEach(() => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.example.test");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token");
  });

  it("Redis の値を返す", async () => {
    const result = Buffer.from(JSON.stringify({ results: [1] })).toString("base64");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json([{ result }])));
    const { getCached } = await loadCache();

    expect(await getCached("k")).toEqual({ results: [1] });
  });

  it("Redis に接続できなくても例外を投げず、メモリ内のキャッシュに切り替える", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    const { getCached, setCached } = await loadCache();

    await setCached("k", "v");
    expect(await getCached("k")).toBe("v");
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining("[itunesCache] redis unavailable"),
      expect.anything()
    );
  });
});
