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

## ライセンス

MIT
