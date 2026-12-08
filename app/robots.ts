import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/admin/", "/api/", "/studio/"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow
      },
      {
        userAgent: [
          "OAI-SearchBot",
          "GPTBot",
          "PerplexityBot",
          "Google-Extended",
          "ClaudeBot",
          "Claude-SearchBot",
          "Claude-User",
          "Applebot-Extended"
        ],
        allow: "/",
        disallow
      }
    ],
    sitemap: "https://www.katpanadesert.com/sitemap.xml",
    host: "https://www.katpanadesert.com"
  };
}
