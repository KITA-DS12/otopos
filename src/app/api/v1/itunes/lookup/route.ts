import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rateLimit";
import { getCached, setCached } from "@/lib/itunesCache";

// クライアントの JSONP が失敗した場合のフォールバック用プロキシ。
// Redis キャッシュ（TTL: 1時間）でサーバー側の iTunes API 呼び出しを最小化する。

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!await checkRateLimit(`itunes:lookup:${ip}`, 30, "60 s")) {
    console.warn("[iTunes proxy] rate limit exceeded", { ip, endpoint: "lookup" });
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const cacheKey = `lookup:${id}`;
  const cached = await getCached<unknown>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  const params = new URLSearchParams({
    id,
    entity: "song",
    country: "JP",
    lang: "ja_jp",
  });

  const res = await fetch(`https://itunes.apple.com/lookup?${params.toString()}`);
  if (!res.ok) {
    console.error("[iTunes proxy] upstream error", { endpoint: "lookup", status: res.status });
    return NextResponse.json({ error: "iTunes API error" }, { status: 502 });
  }

  const data = await res.json();
  await setCached(cacheKey, data);
  return NextResponse.json(data);
}
