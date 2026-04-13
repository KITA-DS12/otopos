import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { adminDb } from "@/lib/firestore";
import { authBoxSchema } from "@/schemas";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = authBoxSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid request" }, { status: 400 });
  }

  const doc = await adminDb.collection("boxes").doc(id).get();
  if (!doc.exists) {
    return NextResponse.json({ error: "Box not found" }, { status: 404 });
  }

  const { passphraseHash } = doc.data()!;
  const ok = await bcrypt.compare(parsed.data.passphrase, passphraseHash);
  if (!ok) {
    return NextResponse.json({ error: "incorrect passphrase" }, { status: 401 });
  }

  return NextResponse.json({ ok: true });
}
