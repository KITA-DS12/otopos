import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const REDIS_URL = "https://redis.example.test";

// メモリ内の記録はモジュールに保持されるため、テストごとに読み込み直す
async function loadCheckRateLimit() {
  vi.resetModules();
  return (await import("./rateLimit")).checkRateLimit;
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
  it("外部通信せず、上限を超えたリクエストだけを拒否する", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const checkRateLimit = await loadCheckRateLimit();

    expect(await checkRateLimit("a", 2, "60 s")).toBe(true);
    expect(await checkRateLimit("a", 2, "60 s")).toBe(true);
    expect(await checkRateLimit("a", 2, "60 s")).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("キーごとに別々に数える", async () => {
    const checkRateLimit = await loadCheckRateLimit();

    expect(await checkRateLimit("a", 1, "60 s")).toBe(true);
    expect(await checkRateLimit("b", 1, "60 s")).toBe(true);
    expect(await checkRateLimit("a", 1, "60 s")).toBe(false);
  });

  it("期間が過ぎると再び許可する", async () => {
    vi.useFakeTimers();
    const checkRateLimit = await loadCheckRateLimit();

    expect(await checkRateLimit("a", 1, "1 h")).toBe(true);
    vi.advanceTimersByTime(60 * 60 * 1000 - 1);
    expect(await checkRateLimit("a", 1, "1 h")).toBe(false);
    vi.advanceTimersByTime(1);
    expect(await checkRateLimit("a", 1, "1 h")).toBe(true);
  });
});

describe("Redis 設定済みのとき", () => {
  beforeEach(() => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", REDIS_URL);
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token");
  });

  it("Redis の判定結果に従う", async () => {
    // スライディングウィンドウのスクリプトは残り回数を返し、負数なら上限超過を表す
    // SDK はコマンドを /pipeline にまとめて送るため、応答は配列になる
    const fetchMock = vi.fn(async () => Response.json([{ result: [-1, 5] }]));
    vi.stubGlobal("fetch", fetchMock);
    const checkRateLimit = await loadCheckRateLimit();

    expect(await checkRateLimit("a", 5, "60 s")).toBe(false);
    expect(String((fetchMock.mock.calls as unknown[][])[0][0])).toContain(REDIS_URL);
    expect(console.error).not.toHaveBeenCalled();
  });

  it("Redis に接続できなくても例外を投げず、メモリ内の制限に切り替える", async () => {
    // 2026-11 の障害: DB 削除でホスト名を解決できず、API が空の 500 を返していた
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    const checkRateLimit = await loadCheckRateLimit();

    expect(await checkRateLimit("a", 1, "60 s")).toBe(true);
    expect(await checkRateLimit("a", 1, "60 s")).toBe(false);
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining("[rateLimit] redis unavailable"),
      expect.anything()
    );
  });
});
