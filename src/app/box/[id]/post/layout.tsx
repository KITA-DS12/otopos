import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "曲を届ける",
};

export default function PostLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
