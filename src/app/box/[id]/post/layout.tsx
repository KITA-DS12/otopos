import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "曲を投稿する",
};

export default function PostLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
