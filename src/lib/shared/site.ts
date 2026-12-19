/**
 * Canonical public site URL helper.
 * Switches cleanly once NEXT_PUBLIC_SITE_URL is set to the custom domain.
 */
export function getSiteUrl(): string {
  const rawUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "https://neostudio-five.vercel.app");

  const withProtocol = rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`;
  return withProtocol.replace(/\/+$/, "");
}

export const SITE_NAME = "NEOSTUDIO";
export const SITE_DEFAULT_TITLE =
  "NEOSTUDIO — Independent Design & Web Collective";
export const SITE_DEFAULT_DESCRIPTION =
  "Websites, brand identity, packaging, short-form launch visuals, and custom illustration for ambitious startups and consumer brands.";
