import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "回答する",
};

export default function PostLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
