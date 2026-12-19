import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/shared/site";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/panel/", "/api/", "/styleguide", "/login"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
