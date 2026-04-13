# Apple Music 利用規約・実装ガイドライン

## 採用方針

おとぽすとでは **Apple Music 公式埋め込みプレイヤー（embed.music.apple.com）** を使用する。  
iTunes Search API の `previewUrl` を `<audio>` タグで直接再生するカスタムプレイヤーは使用しない。

**理由**: Apple のガイドラインが「カスタム HTML5 オーディオプレイヤーによるプレビュー再生」を明示的に推奨していないため、公式 embed が最も安全で準拠した方法である。

## 公式 embed プレイヤーの仕様

- Apple Music にサインインしていないユーザー: **30秒プレビュー**のみ
- Apple Music サブスクライバー: フルトラック再生可能
- 埋め込み形式:

```
https://embed.music.apple.com/jp/album/{album-id}?i={track-id}
```

- iTunes Search API の `trackViewUrl`（例: `https://music.apple.com/jp/album/.../...?i=xxx`）から embed URL に変換して使用する

## 遵守事項（死守）

### 再生

- [ ] 連続再生（オートプレイ・連続キュー）は禁止
- [ ] 音声ファイルのキャッシュ・ダウンロード・保存は禁止
- [ ] プレビューのループ・繰り返し再生は禁止
- [ ] 動画との同期再生は禁止

### 表示・リンク

- [ ] Apple が提供する **「Listen on Apple Music」バッジ**（公式 SVG のみ）を必ず表示する
- [ ] バッジは Apple Music / iTunes Store ページへ直接リンクする
- [ ] バッジのカスタマイズ（色変更・回転・アニメーション・エフェクト追加）は禁止
- [ ] "provided courtesy of iTunes" の attribution を表示する
- [ ] ジャケット画像・メタデータは再生・プレイリスト表示の目的のみに使用する（広告・マーケティング目的への転用禁止）

### サービス設計

- [ ] おとぽすとを音楽ストリーミングサービスとして見せない
- [ ] プレビューを単体のエンターテインメントとして提供しない（あくまで楽曲の紹介・発見の補助）

## iTunes Search API の制限

- レートリミット: **20リクエスト/分**（無料利用の場合）
- 検索結果ページネーション: `limit`（最大200）と `offset` で制御
- API プロキシ: おとぽすとでは Next.js API Route 経由でプロキシし CORS を回避する

## 参考リンク

- [Apple Music Identity Guidelines](https://marketing.services.apple/apple-music-identity-guidelines)
- [Apple Music Embeds](https://support.apple.com/en-ca/guide/music-web/apdm0783785d/web)
- [iTunes Search API](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/index.html)
- [MusicKit JS](https://developer.apple.com/documentation/musickitjs)
