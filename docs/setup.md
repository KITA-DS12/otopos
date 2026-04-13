# セットアップガイド

## あなた側で必要な作業（開発開始前）

### 1. Firebase プロジェクトの作成

[Firebase Console](https://console.firebase.google.com/) にアクセスし、新規プロジェクトを作成する。

```
プロジェクト名: otopost（任意）
Google Analytics: 任意
```

### 2. Firestore の有効化

Firebase Console → Firestore Database → データベースを作成

```
モード: 本番環境モード
ロケーション: asia-northeast1（東京）
```

### 3. Firebase Hosting の有効化

Firebase Console → Hosting → 使ってみる（ウィザードに従う）

### 4. Firebase Web アプリの登録

Firebase Console → プロジェクトの設定 → アプリを追加 → ウェブ

登録後に表示される設定値（`firebaseConfig`）を `.env.local` に記載する（後述）。

### 5. Firebase CLI のインストールとログイン

```bash
npm install -g firebase-tools
firebase login
firebase use --add  # プロジェクトを選択
```

### 6. 環境変数の設定

`.env.local` を作成し、Firebase Console で取得した値を設定する。

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

## 開発環境のセットアップ

```bash
pnpm install
pnpm dev
```

## デプロイ

```bash
pnpm build
firebase deploy
```
