import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "届けました",
};

export default function DoneLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
