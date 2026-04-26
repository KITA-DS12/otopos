// iTunes Search API は fetch() だと CORS エラーになるため JSONP で呼び出す。
// script タグは same-origin 制約を受けないため、CORS ヘッダーが不要。

const DEFAULT_TIMEOUT = 15000;

export class ITunesAPIError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ITunesAPIError";
  }
}

export async function fetchWithJSONP<T = unknown>(
  url: string,
  timeout: number = DEFAULT_TIMEOUT
): Promise<T> {
  return new Promise((resolve, reject) => {
    const callbackName = `iTunesCallback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const timeoutId = setTimeout(() => {
      cleanup();
      reject(new ITunesAPIError("リクエストがタイムアウトしました"));
    }, timeout);

    const script = document.createElement("script");

    const cleanup = () => {
      clearTimeout(timeoutId);
      script.parentNode?.removeChild(script);
      // @ts-expect-error - JSONP グローバルコールバックの削除
      delete window[callbackName];
    };

    // @ts-expect-error - JSONP グローバルコールバックの登録
    window[callbackName] = (data: T) => {
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      cleanup();
      reject(new ITunesAPIError("ネットワークエラーが発生しました"));
    };

    const separator = url.includes("?") ? "&" : "?";
    script.src = `${url}${separator}callback=${callbackName}`;
    document.head.appendChild(script);
  });
}
