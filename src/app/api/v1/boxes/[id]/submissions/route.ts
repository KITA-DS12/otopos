import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firestore";
import { createSubmissionSchema } from "@/schemas";
import { checkRateLimit } from "@/lib/rateLimit";
import type { StoredSubmission } from "@/types";

const PAGE_LIMIT = 30;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const boxDoc = await adminDb.collection("boxes").doc(id).get();
  if (!boxDoc.exists) {
    return NextResponse.json({ error: "Box not found" }, { status: 404 });
  }

  const cursor = req.nextUrl.searchParams.get("cursor");

  let query = adminDb
    .collection("boxes")
    .doc(id)
    .collection("submissions")
    .orderBy("createdAt", "desc")
    .limit(PAGE_LIMIT + 1); // 1件多く取得して次ページ有無を判定

  if (cursor) {
    const cursorDoc = await adminDb
      .collection("boxes")
      .doc(id)
      .collection("submissions")
      .doc(cursor)
      .get();
    if (cursorDoc.exists) {
      query = query.startAfter(cursorDoc);
    }
  }

  const snapshot = await query.get();
  const hasMore = snapshot.docs.length > PAGE_LIMIT;
  const docs = hasMore ? snapshot.docs.slice(0, PAGE_LIMIT) : snapshot.docs;

  const submissions: StoredSubmission[] = docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      boxId: id,
      trackId: data.trackId,
      trackName: data.trackName,
      artistName: data.artistName,
      comment: data.comment,
      nickname: data.nickname,
      createdAt: data.createdAt,
      reply: data.reply ?? null,
    };
  });

  const nextCursor = hasMore ? docs[docs.length - 1].id : null;

  return NextResponse.json({ submissions, nextCursor });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // IPベースのレート制限: 1分間に5件まで
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!checkRateLimit(`submission:${ip}`, { limit: 5, windowMs: 60_000 })) {
    return NextResponse.json({ error: "リクエストが多すぎます。しばらくお待ちください。" }, { status: 429 });
  }

  const submissionsRef = adminDb.collection("boxes").doc(id).collection("submissions");

  const [boxDoc, countSnap] = await Promise.all([
    adminDb.collection("boxes").doc(id).get(),
    submissionsRef.count().get(),
  ]);

  if (!boxDoc.exists) {
    return NextResponse.json({ error: "Box not found" }, { status: 404 });
  }

  // 箱ごとの投稿上限: 500件
  if (countSnap.data().count >= 500) {
    return NextResponse.json(
      { error: "この箱への投稿は上限に達しました。" },
      { status: 422 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = createSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const ref = await submissionsRef.add({
    ...parsed.data,
    createdAt: new Date().toISOString(),
    reply: null,
  });

  return NextResponse.json({ id: ref.id }, { status: 201 });
}
