# アーキテクチャ

## 技術スタック

| カテゴリ | 採用技術 | 理由 |
|---|---|---|
| フレームワーク | Next.js (App Router) + TypeScript | SSR/SSG・OGP生成・API Routes を一元管理できる |
| UI | Tailwind CSS + Framer Motion + Lucide React | 高速なスタイリングとアニメーション |
| データベース | Firebase Firestore | サーバーレス・従量課金・リアルタイム更新 |
| ホスティング | Firebase Hosting | 低コスト・CDN・Firebase との親和性 |
| ドメイン | otopost.app（Cloud Domains） | `.app` は HTTPS 強制・Google 管理で Firebase と親和性が高い |
| OGP画像生成 | `next/og`（ImageResponse） | Edge Runtime でサーバーレス画像生成 |
| バリデーション | Zod | スキーマ定義とランタイム検証を兼ねる |
| 外部API | iTunes Search API | 無料・認証不要で楽曲検索・メタデータ取得 |
| 試聴プレイヤー | Apple Music 公式 embed | 利用規約準拠・Apple が提供する公式UI |
| パッケージ管理 | pnpm | 高速・ディスク効率 |

## システム構成

```
ブラウザ
  │
  ├─ GET /                          トップページ（箱の作成）
  ├─ GET /box/[id]                  箱ページ（楽曲一覧）
  ├─ GET /box/[id]/post             投稿フォーム
  ├─ GET /box/[id]/manage           管理画面（合言葉認証）
  ├─ GET /box/[id]/submissions/[subId]  投稿詳細ページ（OGP付き・試聴）
  │
  └─ Next.js API Routes (/api/v1/*)
       ├─ POST   /boxes                             箱の作成
       ├─ GET    /boxes/[id]                        箱の取得
       ├─ POST   /boxes/[id]/auth                   合言葉の認証
       ├─ GET    /boxes/[id]/submissions             投稿一覧
       ├─ POST   /boxes/[id]/submissions             投稿の作成
       ├─ DELETE /boxes/[id]/submissions/[subId]     投稿の削除（オーナーのみ）
       ├─ PUT    /boxes/[id]/submissions/[subId]/reply  感想の返信（オーナーのみ）
       └─ GET    /itunes/search                     iTunes API プロキシ
```

## 試聴プレイヤー

Apple Music 公式 embed を使用する（[利用規約詳細](./apple-music-guidelines.md)）。

```
https://embed.music.apple.com/jp/album/{album-id}?i={track-id}
```

- 一覧ページ: 楽曲カードをクリック → 投稿詳細ページへ遷移
- 詳細ページ: 公式 embed プレイヤーを表示し、試聴・フルリンクを提供
- 連続再生・自動再生は実装しない

## OGP 画像

| URL | 画像内容 |
|---|---|
| `/box/[id]/opengraph-image` | サービス名 + お題テキスト |
| `/box/[id]/submissions/[subId]/opengraph-image` | 楽曲名・アーティスト名・ジャケット・コメント |

`next/og` の ImageResponse（Edge Runtime）で動的生成。

## N+1 対策

Submission ドキュメントにオーナー返信（reply）をインラインで埋め込む。  
一覧取得時に Submission を1クエリで取得すれば返信情報も同時に取得できる。

## セキュリティ方針

- 合言葉は bcrypt でハッシュ化して Firestore に保存（平文は保存しない）
- 管理画面セッションはブラウザの localStorage に合言葉を保持（重要情報を扱わないため許容）
- iTunes API は Next.js API Route 経由でプロキシし、CORS を回避する
- Content Security Policy は middleware で付与する

## コスト方針

- Firebase Spark プラン（無料枠）での運用を目指す
- Firestore 読み取り: 50,000回/日、書き込み: 20,000回/日 が無料枠
- ジャケット画像は iTunes CDN から直接参照し、Firebase Storage を使用しない

## デザイン方針

- 音楽文化に根ざした質感（レコード・カセット・コンサートポスター的なグラフィック感）
- 強いタイポグラフィ、エディトリアルな構成
- 紫・青系グラデーション、ガラスモーフィズム、ブロブ型イラスト等の汎用AI風デザインを使用しない
- 絵文字は使用しない。アイコンは Lucide React を使用する
- 温かみのある配色（暖色系・チャコール・クリーム等）
