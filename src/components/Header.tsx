"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlusCircle } from "lucide-react";

export default function Header() {
  const pathname = usePathname();
  const showCreate = pathname !== "/";

  return (
    <header className="bg-surface border-b border-border/50">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/logo.png" alt="おとぽすと" width={28} height={28} />
          <span className="text-[17px] font-semibold text-primary tracking-[0.08em]">
            おとぽすと
          </span>
        </Link>

        {showCreate && (
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm font-medium text-white bg-primary hover:bg-primary-hover rounded-xl px-3.5 py-1.5 transition-colors"
          >
            <PlusCircle size={15} />
            お題をつくる
          </Link>
        )}
      </div>
    </header>
  );
}
