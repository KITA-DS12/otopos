import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firestore";
import { createSubmissionSchema } from "@/schemas";
import { checkRateLimit } from "@/lib/rateLimit";
import type { StoredSubmission } from "@/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const boxDoc = await adminDb.collection("boxes").doc(id).get();
  if (!boxDoc.exists) {
    return NextResponse.json({ error: "Box not found" }, { status: 404 });
  }

  const snapshot = await adminDb
    .collection("boxes")
    .doc(id)
    .collection("submissions")
    .orderBy("createdAt", "desc")
    .get();

  const submissions: StoredSubmission[] = snapshot.docs.map((doc) => {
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

  return NextResponse.json({ submissions });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // IPベースのレート制限: 1分間に10件まで
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!checkRateLimit(`submission:${ip}`, { limit: 10, windowMs: 60_000 })) {
    return NextResponse.json({ error: "リクエストが多すぎます。しばらくお待ちください。" }, { status: 429 });
  }

  const boxDoc = await adminDb.collection("boxes").doc(id).get();
  if (!boxDoc.exists) {
    return NextResponse.json({ error: "Box not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const ref = await adminDb
    .collection("boxes")
    .doc(id)
    .collection("submissions")
    .add({
      ...parsed.data,
      createdAt: new Date().toISOString(),
      reply: null,
    });

  return NextResponse.json({ id: ref.id }, { status: 201 });
}
