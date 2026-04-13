import { NextRequest, NextResponse } from "next/server";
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
