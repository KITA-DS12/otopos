import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { adminDb } from "@/lib/firestore";

// 管理者認証: Authorization ヘッダーに合言葉を含める
async function verifyOwner(boxId: string, req: NextRequest): Promise<boolean> {
  const passphrase = req.headers.get("x-passphrase");
  if (!passphrase) return false;

  const boxDoc = await adminDb.collection("boxes").doc(boxId).get();
  if (!boxDoc.exists) return false;

  return bcrypt.compare(passphrase, boxDoc.data()!.passphraseHash);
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
