import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "返信・削除する",
};

export default function ManageLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
