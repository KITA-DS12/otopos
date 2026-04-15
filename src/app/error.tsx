"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-bg">
      <div className="text-center">
        <h1 className="text-lg font-bold text-text-primary mb-2">
          エラーが発生しました
        </h1>
        <p className="text-sm text-text-secondary mb-6">
          しばらく時間をおいてから再度お試しください。
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={reset}
            className="text-sm font-medium text-white bg-primary hover:bg-primary-hover rounded-xl px-4 py-2 transition-colors"
          >
            再試行
          </button>
          <Link
            href="/"
            className="text-sm font-medium text-text-secondary hover:text-text-primary border border-border rounded-xl px-4 py-2 transition-colors"
          >
            トップへ戻る
          </Link>
        </div>
      </div>
    </div>
  );
}
