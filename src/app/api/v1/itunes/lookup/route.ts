import { NextRequest, NextResponse } from "next/server";

const ITUNES_LOOKUP_BASE = "https://itunes.apple.com/lookup";

// 複数の trackId をカンマ区切りで受け取りまとめて取得する
// 例: GET /api/v1/itunes/lookup?ids=123456,789012
export async function GET(req: NextRequest) {
  const ids = req.nextUrl.searchParams.get("ids");
  if (!ids || ids.trim() === "") {
    return NextResponse.json({ error: "ids is required" }, { status: 400 });
  }

  // trackId のリストをバリデーション（数字とカンマのみ許可）
  if (!/^[\d,]+$/.test(ids)) {
    return NextResponse.json({ error: "invalid ids format" }, { status: 400 });
  }

  const params = new URLSearchParams({
    id: ids,
    entity: "song",
    country: "JP",
    lang: "ja_jp",
  });

  const res = await fetch(`${ITUNES_LOOKUP_BASE}?${params.toString()}`, {
    next: { revalidate: 3600 }, // 楽曲メタデータは 1 時間キャッシュ
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: "iTunes Lookup API request failed" },
      { status: 502 }
    );
  }

  const data = await res.json();
  return NextResponse.json(data);
}
