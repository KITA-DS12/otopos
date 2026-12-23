const FALLBACK_MESSAGE = "エラーが発生しました。時間をおいて再度お試しください。";

// API の応答を読み、失敗なら画面にそのまま表示できる文言の Error を投げる。
// サーバー障害時は空ボディや HTML が返るため、JSON として読めない場合も既定文言にする。
export async function readApiResponse<T>(res: Response): Promise<T> {
  const json = await res.json().catch(() => null);
  if (!res.ok || json === null) {
    // 入力検証エラーの error はオブジェクトなので、文字列のときだけ表示する
    throw new Error(typeof json?.error === "string" ? json.error : FALLBACK_MESSAGE);
  }
  return json as T;
}
