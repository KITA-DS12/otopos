import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { adminDb } from "@/lib/firestore";
import { DEFAULT_BOX_TITLE } from "@/lib/constants";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const doc = await adminDb.collection("boxes").doc(id).get();

  if (!doc.exists) {
    return NextResponse.json({ error: "Box not found" }, { status: 404 });
  }

  const data = doc.data()!;
  return NextResponse.json({
    id: doc.id,
    title: data.title || DEFAULT_BOX_TITLE,
    ownerName: data.ownerName || "匿名",
    createdAt: data.createdAt,
  });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const passphrase = req.headers.get("x-passphrase");
  if (!passphrase) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const boxRef = adminDb.collection("boxes").doc(id);
  const boxDoc = await boxRef.get();
  if (!boxDoc.exists) {
    return NextResponse.json({ error: "Box not found" }, { status: 404 });
  }

  const isOwner = await bcrypt.compare(passphrase, boxDoc.data()!.passphraseHash);
  if (!isOwner) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // submissions サブコレクションを全件削除してから箱を削除
  const submissions = await boxRef.collection("submissions").listDocuments();
  const batch = adminDb.batch();
  for (const ref of submissions) {
    batch.delete(ref);
  }
  batch.delete(boxRef);
  await batch.commit();

  return new NextResponse(null, { status: 204 });
}
