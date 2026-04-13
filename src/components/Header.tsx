import Image from "next/image";
import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-surface border-b border-border/50">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/logo.png" alt="おとぽすと" width={28} height={28} />
          <span className="text-[17px] font-semibold text-text-primary tracking-[0.08em]">
            おとぽすと
          </span>
        </Link>
      </div>
    </header>
  );
}
