import type { Metadata } from "next";
import { adminDb } from "@/lib/firestore";
import SubmissionDetailClient from "./SubmissionDetailClient";

export async function generateMetadata(
  { params }: { params: Promise<{ id: string; subId: string }> }
): Promise<Metadata> {
  const { id, subId } = await params;
  const doc = await adminDb
    .collection("boxes")
    .doc(id)
    .collection("submissions")
    .doc(subId)
    .get();

  if (!doc.exists) return { title: "おとぽすと" };

  const data = doc.data()!;
  const title = `${data.trackName} / ${data.artistName}`;
  const description = data.comment || `${data.artistName}の曲が届きました`;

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

export default function SubmissionDetailPage() {
  return <SubmissionDetailClient />;
}
