# おとぽすと（oto-post）

> 音楽を、誰かへ届ける箱。

「おとぽすと」は、音楽の布教をテーマにした匿名投稿サービスです。  
質問箱・マシュマロのように箱のURLをSNSでシェアし、受け取った側が iTunes API で曲を検索して投稿します。届いた楽曲は Apple Music Preview で30秒試聴できます。

## ドキュメント

| ドキュメント | 内容 |
|---|---|
| [コンセプト](docs/concept.md) | サービスの背景・ユーザーストーリー |
| [機能要件](docs/requirements.md) | 機能一覧・データモデル |
| [アーキテクチャ](docs/architecture.md) | 技術スタック・システム構成 |
| [Apple Music ガイドライン](docs/apple-music-guidelines.md) | 利用規約・実装上の制約 |
| [セットアップ](docs/setup.md) | Firebase 初期設定・開発環境構築 |

## 開発

```bash
pnpm install
pnpm dev
pnpm test  # 単体テスト
```

## Redis（任意）

連投制限と iTunes 検索のキャッシュは、Redis がなくてもメモリ内で動きます。
ただし Cloud Run のインスタンスごとに数えるため、台数が増えると連投制限が緩くなり、再起動するとリセットされます。

アクセスが増えたら、次の手順で Redis に切り替えます。コードの変更とイメージの再ビルドは不要です。

1. [Upstash](https://console.upstash.com) で Redis の DB を作成する
2. `.env.production.local` の `UPSTASH_REDIS_REST_URL` と `UPSTASH_REDIS_REST_TOKEN` に、REST API 用の値を設定する
3. `make deploy-cloud-run` を実行する

メモリ内の処理に戻すときは、2 の値を空にして 3 を実行します。
Redis に接続できない間もメモリ内の処理に切り替わり、ログに `redis unavailable` と出力されます。

## ライセンス

MIT
