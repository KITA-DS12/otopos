import { NextRequest, NextResponse } from "next/server";

const ITUNES_API_BASE = "https://itunes.apple.com/search";

export async function GET(req: NextRequest) {
  const term = req.nextUrl.searchParams.get("term");
  if (!term || term.trim() === "") {
    return NextResponse.json({ error: "term is required" }, { status: 400 });
  }

  const params = new URLSearchParams({
    term: term.trim(),
    media: "music",
    entity: "song",
    country: "JP",
    lang: "ja_jp",
    limit: "50",
  });

  const res = await fetch(`${ITUNES_API_BASE}?${params.toString()}`, {
    // iTunes API のレスポンスは短時間キャッシュしてレートリミットを抑制する
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: "iTunes API request failed" },
      { status: 502 }
    );
  }

  const data = await res.json();
  return NextResponse.json(data);
}
