import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/box/*/post/"],
      },
    ],
    sitemap: "https://otopost.app/sitemap.xml",
  };
}
