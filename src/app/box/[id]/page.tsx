import type { Metadata } from "next";
import { adminDb } from "@/lib/firestore";
import { DEFAULT_BOX_TITLE } from "@/lib/constants";
import BoxPageClient from "./BoxPageClient";

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const { id } = await params;
  const doc = await adminDb.collection("boxes").doc(id).get();
  if (!doc.exists) return { title: "おとぽすと" };

  const data = doc.data()!;
  const title = data.title || DEFAULT_BOX_TITLE;
  const ownerName = data.ownerName || "匿名";
  const description = `${ownerName}さんのリクエスト箱`;

  return {
    title: `${title} | おとぽすと`,
    description,
    openGraph: {
      title,
      description,
      siteName: "おとぽすと",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default function BoxPage() {
  return <BoxPageClient />;
}
