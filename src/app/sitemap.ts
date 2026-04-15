import type { MetadataRoute } from "next";

// 箱・投稿ページはユーザー生成コンテンツのため列挙不可。静的ページのみ登録する。
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://otopost.app", lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: "https://otopost.app/privacy", lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    { url: "https://otopost.app/terms", lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
  ];
}
