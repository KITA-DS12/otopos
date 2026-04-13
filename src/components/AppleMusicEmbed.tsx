"use client";

// Apple Music 公式埋め込みプレイヤー
// 利用規約: docs/apple-music-guidelines.md 参照
// - 連続再生禁止
// - 未認証ユーザーは30秒プレビューのみ
type Props = {
  trackViewUrl: string; // 例: https://music.apple.com/jp/album/xxx/yyy?i=zzz
};

function toEmbedUrl(trackViewUrl: string): string {
  // https://music.apple.com/jp/... → https://embed.music.apple.com/jp/...
  return trackViewUrl.replace("https://music.apple.com/", "https://embed.music.apple.com/");
}

export default function AppleMusicEmbed({ trackViewUrl }: Props) {
  const embedUrl = toEmbedUrl(trackViewUrl);

  return (
    <div className="w-full rounded-xl overflow-hidden">
      <iframe
        allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write"
        height="175"
        src={embedUrl}
        sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"
        className="w-full border-0 rounded-xl"
        title="Apple Music プレビュー"
      />
    </div>
  );
}
