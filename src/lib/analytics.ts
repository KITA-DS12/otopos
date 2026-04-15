// GA4 カスタムイベントのラッパー。
// gtag が未ロードの場合（開発環境・ブロッカー等）は無視する。

type EventParams = Record<string, string | number | boolean>;

export function trackEvent(name: string, params?: EventParams) {
  if (typeof window === "undefined") return;
  if (typeof (window as unknown as { gtag?: unknown }).gtag !== "function") return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).gtag("event", name, params);
}
