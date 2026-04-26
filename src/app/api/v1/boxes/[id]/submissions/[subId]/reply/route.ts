import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { adminDb } from "@/lib/firestore";
import { createReplySchema } from "@/schemas";

async function verifyOwner(boxId: string, req: NextRequest): Promise<boolean> {
  const raw = req.headers.get("x-passphrase");
  if (!raw) return false;
  const passphrase = decodeURIComponent(raw);

  const boxDoc = await adminDb.collection("boxes").doc(boxId).get();
  if (!boxDoc.exists) return false;

  return bcrypt.compare(passphrase, boxDoc.data()!.passphraseHash);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; subId: string }> }
) {
  const { id, subId } = await params;

  const isOwner = await verifyOwner(id, req);
  if (!isOwner) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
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

  const reply = {
    comment: parsed.data.comment,
    createdAt: new Date().toISOString(),
  };

  await ref.update({ reply });
  return NextResponse.json({ reply });
}
