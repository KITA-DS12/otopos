import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { adminDb } from "@/lib/firestore";
import type { StoredSubmission } from "@/types";

// 管理者認証: Authorization ヘッダーに合言葉を含める
async function verifyOwner(boxId: string, req: NextRequest): Promise<boolean> {
  const raw = req.headers.get("x-passphrase");
  if (!raw) return false;
  const passphrase = decodeURIComponent(raw);

  const boxDoc = await adminDb.collection("boxes").doc(boxId).get();
  if (!boxDoc.exists) return false;

  return bcrypt.compare(passphrase, boxDoc.data()!.passphraseHash);
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; subId: string }> }
) {
  const { id, subId } = await params;

  const doc = await adminDb
    .collection("boxes")
    .doc(id)
    .collection("submissions")
    .doc(subId)
    .get();

  if (!doc.exists) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  const data = doc.data()!;
  const submission: StoredSubmission = {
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

  return NextResponse.json(submission);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; subId: string }> }
) {
  const { id, subId } = await params;

  const isOwner = await verifyOwner(id, req);
  if (!isOwner) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const ref = adminDb
    .collection("boxes")
    .doc(id)
    .collection("submissions")
    .doc(subId);

  const doc = await ref.get();
  if (!doc.exists) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  await ref.delete();
  return new NextResponse(null, { status: 204 });
}
