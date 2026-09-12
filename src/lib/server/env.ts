import "server-only";
import { z } from "zod";

const envSchema = z.object({
  SUPABASE_URL: z.string().url("SUPABASE_URL must be a valid URL"),
  SUPABASE_SERVICE_ROLE_KEY: z
    .string()
    .min(32, "SUPABASE_SERVICE_ROLE_KEY must be at least 32 characters"),
  SESSION_SECRET: z
    .string()
    .min(32, "SESSION_SECRET must be at least 32 characters"),
  IP_HASH_PEPPER: z
    .string()
    .min(32, "IP_HASH_PEPPER must be at least 32 characters"),
  BOOTSTRAP_SECRET: z
    .string()
    .min(32, "BOOTSTRAP_SECRET must be at least 32 characters"),
  NEXT_PUBLIC_SITE_URL: z
    .string()
    .optional()
    .transform((val) => {
      const candidate =
        val?.trim() ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL
          ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
          : process.env.VERCEL_URL
          ? `https://${process.env.VERCEL_URL}`
          : "https://neostudio-five.vercel.app");
      return candidate.startsWith("http") ? candidate : `https://${candidate}`;
    })
    .pipe(z.string().url("NEXT_PUBLIC_SITE_URL must be a valid URL")),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const formattedErrors = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  throw new Error(
    `Missing or invalid environment variables:\n${formattedErrors}\nCheck .env.local or production configuration.`
  );
}

export const env = parsed.data;
