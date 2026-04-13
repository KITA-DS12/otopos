import Image from "next/image";
import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-surface border-b border-border">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="おとぽすと" width={32} height={32} />
          <span className="font-bold text-lg text-text-primary tracking-tight">
            おとぽすと
          </span>
        </Link>
      </div>
    </header>
  );
}
