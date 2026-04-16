import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rateLimit";
import { getCached, setCached } from "@/lib/itunesCache";

// クライアントの JSONP が失敗した場合のフォールバック用プロキシ。
// Redis キャッシュ（TTL: 1時間）でサーバー側の iTunes API 呼び出しを最小化する。

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!await checkRateLimit(`itunes:search:${ip}`, 30, "60 s")) {
    console.warn("[iTunes proxy] rate limit exceeded", { ip, endpoint: "search" });
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const term = searchParams.get("term")?.trim();
  if (!term) {
    return NextResponse.json({ error: "term is required" }, { status: 400 });
  }

  const cacheKey = `search:${term}`;
  const cached = await getCached<unknown>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  const params = new URLSearchParams({
    term,
    media: "music",
    entity: "song",
    country: "JP",
    lang: "ja_jp",
    limit: "50",
  });

  const res = await fetch(`https://itunes.apple.com/search?${params.toString()}`);
  if (!res.ok) {
    console.error("[iTunes proxy] upstream error", { endpoint: "search", status: res.status });
    return NextResponse.json({ error: "iTunes API error" }, { status: 502 });
  }

  const data = await res.json();
  await setCached(cacheKey, data);
  return NextResponse.json(data);
}
