import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// サーバーサイド専用。クライアントバンドルに含めないこと

function getAdminApp() {
  if (getApps().length > 0) {
    return getApps()[0];
  }
  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      // 環境変数内の \n をエスケープシーケンスとして解釈する
      privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
  });
}

// Proxy による遅延初期化:
// モジュール読み込み時ではなく、最初のプロパティアクセス時に初期化する。
// ビルド時（env vars なし）にクラッシュしないようにするため。
export const adminDb = new Proxy({} as ReturnType<typeof getFirestore>, {
  get(_target, prop) {
    const db = getFirestore(getAdminApp());
    const value = (db as any)[prop];
    return typeof value === "function" ? value.bind(db) : value;
  },
});
