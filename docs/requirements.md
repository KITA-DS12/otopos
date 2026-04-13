# 機能要件

## 機能一覧

### 箱の作成

- お題テキストを設定できる（任意。未設定時は「あなたのおすすめ曲を教えてください」を表示）
- 合言葉を設定する（管理画面へのアクセスに使用。bcrypt でハッシュ化して保存）
- 作成後、固有のURLが発行される（`/box/[id]`）
- 1人（1ブラウザ）が複数の箱を作成することを許容する
- 箱の識別はURLのID + 合言葉のセットで行う（アカウント概念なし）

### 箱ページ（公開 `/box/[id]`）

- お題と届いた楽曲一覧を表示する
- 楽曲カードに「楽曲名 / アーティスト名 / ジャケット画像 / コメント / ニックネーム」を表示する
- オーナーから返信がある投稿はカードに返信ありの表示を出す
- 楽曲の投稿フォームへ遷移できる
- 同じ楽曲の重複投稿を許可する
- 投稿は新着順に並ぶ

### 楽曲の投稿（投稿者 `/box/[id]/post`）

- iTunes API で楽曲を検索・選択する
- 一言コメントを添えられる（任意）
- ニックネームを設定できる（任意。未入力時は「匿名」。ブラウザの localStorage に保存して次回以降デフォルト入力）
- ログイン不要

### 投稿詳細ページ（`/box/[id]/submissions/[subId]`）

- 楽曲情報（楽曲名・アーティスト名・ジャケット）を表示する
- コメントをフル表示する（一覧では長いコメントは省略される）
- Apple Music 公式埋め込みプレイヤーで試聴できる
- 「Listen on Apple Music」バッジ・リンクを表示する
- オーナーの返信を表示する
- OGP に楽曲名・アーティスト名・コメントを含む画像を生成する

### 管理画面（箱オーナー `/box/[id]/manage`）

- 合言葉で入室する
- 同一ブラウザでは localStorage に合言葉を保持し、入室をスキップできる（有効期限なし）
- 投稿を削除できる（物理削除）
- 投稿に感想を返信できる（1投稿に対して1返信）

### SNSシェア

- **箱URL** (`/box/[id]`) の OGP: サービス名 + お題テキスト
- **個別投稿URL** (`/box/[id]/submissions/[subId]`) の OGP: 楽曲名・アーティスト名・コメントを含む画像
- すべての投稿は全員に公開される（非公開設定なし）

## データモデル

### Box（箱）

| フィールド | 型 | 説明 |
|---|---|---|
| `id` | string | nanoid 10文字 |
| `title` | string | お題テキスト（任意） |
| `passphraseHash` | string | 合言葉の bcrypt ハッシュ |
| `createdAt` | timestamp | 作成日時 |

### Submission（投稿）

N+1 を防ぐため、返信（Reply）は Submission ドキュメントにインラインで埋め込む。

iTunes API の利用規約上、`artworkUrl`・`previewUrl`・`trackViewUrl` は Firestore に保存せず、
表示時に iTunes Lookup API でまとめて取得する。

**Firestore に保存するフィールド**

| フィールド | 型 | 説明 |
|---|---|---|
| `id` | string | 自動生成ID |
| `boxId` | string | 所属する箱のID |
| `trackId` | string | iTunes トラックID |
| `trackName` | string | 楽曲名 |
| `artistName` | string | アーティスト名 |
| `comment` | string | 一言コメント（任意） |
| `nickname` | string | 投稿者ニックネーム（未入力時は「匿名」）|
| `createdAt` | timestamp | 投稿日時 |
| `reply` | object \| null | オーナーの返信（以下参照） |

**表示時に iTunes Lookup API から取得するフィールド**

| フィールド | 説明 |
|---|---|
| `artworkUrl` | ジャケット画像URL |
| `previewUrl` | Apple Music Preview URL |
| `trackViewUrl` | Apple Music / iTunes Store URL |

**reply オブジェクト（インライン）**

| フィールド | 型 | 説明 |
|---|---|---|
| `comment` | string | 感想テキスト |
| `createdAt` | timestamp | 返信日時 |

## 制限事項

- 箱の数・投稿数ともに上限なし（ファーストリリース）
- 合言葉を忘れた場合の復旧手段はなし（作成時に注意喚起のみ）
- ユーザー認証なし
- iTunes Search API: 20リクエスト/分 のレートリミットあり
