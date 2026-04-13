import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import bcrypt from "bcryptjs";
import { adminDb } from "@/lib/firestore";
import { createBoxSchema } from "@/schemas";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = createBoxSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { title, ownerName, passphrase } = parsed.data;
  const passphraseHash = await bcrypt.hash(passphrase, 10);
  const id = nanoid(10);

  await adminDb.collection("boxes").doc(id).set({
    title: title.trim(),
    ownerName: ownerName.trim(),
    passphraseHash,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ id }, { status: 201 });
}
