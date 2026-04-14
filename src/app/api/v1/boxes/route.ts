import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import bcrypt from "bcryptjs";
import { adminDb } from "@/lib/firestore";
import { createBoxSchema } from "@/schemas";
import { checkRateLimit } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  // IPベースのレート制限: 1時間に5箱まで
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!checkRateLimit(`createBox:${ip}`, { limit: 5, windowMs: 60 * 60_000 })) {
    return NextResponse.json({ error: "リクエストが多すぎます。しばらくお待ちください。" }, { status: 429 });
  }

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
