import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border/50 mt-auto">
      <div className="max-w-2xl mx-auto px-4 py-6 flex items-center justify-between gap-4">
        <p className="text-xs text-text-muted">© 2026 おとぽすと</p>
        <div className="flex items-center gap-4">
          <Link href="/terms" className="text-xs text-text-muted hover:text-text-secondary transition-colors">
            利用規約
          </Link>
          <Link href="/privacy" className="text-xs text-text-muted hover:text-text-secondary transition-colors">
            プライバシーポリシー
          </Link>
        </div>
      </div>
    </footer>
  );
}
