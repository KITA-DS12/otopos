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

### 7. カスタムドメインの設定（Cloud Domains + Firebase Hosting）

**ドメイン**: `otopost.app`（`.app` TLD は HTTPS が強制されるため安全）

#### 7-1. Cloud Domains でドメインを登録

[Google Cloud Console](https://console.cloud.google.com/) → Network Services → Cloud Domains → ドメインを登録

```
ドメイン: otopost.app
対象プロジェクト: Firebase プロジェクトと同じ GCP プロジェクト
```

#### 7-2. Firebase Hosting にカスタムドメインを追加

Firebase Console → Hosting → カスタムドメインを追加

1. ドメイン名を入力（`otopost.app`）
2. Firebase が提示する DNS レコード（A レコードまたは TXT レコード）を確認する

#### 7-3. DNS レコードを設定

Cloud Domains → 登録したドメイン → DNS を管理 → レコードを追加

Firebase Console に表示された値をそのまま入力する。

| タイプ | ホスト名 | 値 |
|---|---|---|
| A | @ | Firebase が提示するIPアドレス |
| A | www | Firebase が提示するIPアドレス |

#### 7-4. SSL 証明書の自動発行を待つ

DNS 伝播（数分〜数時間）後、Firebase が自動で SSL 証明書を発行する。  
Firebase Console のホスティング画面でステータスが「接続済み」になれば完了。

## ローカル開発

```bash
pnpm install
pnpm dev
```

ブラウザで http://localhost:3000 を開く。

> ローカルでは本番の Firestore に接続される。
> エミュレーターを使う場合は `firebase emulators:start` を別ターミナルで起動し、
> `src/lib/firebase.ts` でエミュレーター接続設定を追加する（任意）。

### 動作確認の手順

1. http://localhost:3000 でお題と合言葉を入力して「箱をつくる」
2. 発行された `/box/[id]` のURLをコピー
3. 「曲を届ける」から楽曲を検索して投稿
4. 箱ページで投稿が表示されることを確認（ジャケット画像・コメント）
5. 投稿カードをクリックして詳細ページと Apple Music embed を確認
6. `/box/[id]/manage` にアクセスして合言葉でログイン → 削除・返信を確認

## デプロイ

```bash
pnpm build
firebase deploy
```
