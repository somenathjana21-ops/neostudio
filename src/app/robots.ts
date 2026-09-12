import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const rawUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://neostudio-five.vercel.app");
  const baseUrl = rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/panel/", "/api/", "/styleguide"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
