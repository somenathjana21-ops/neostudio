import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { supabaseAdmin } from "./supabase";
import {
  CONTENT_SCHEMAS,
  DEFAULT_SITE_CONTENT,
  type ContentKey,
} from "@/lib/shared/content";
import type { Json } from "@/lib/shared/database.types";

const fetchAllSiteContentUncached = async (): Promise<
  typeof DEFAULT_SITE_CONTENT
> => {
  const { data, error } = await supabaseAdmin
    .from("site_content")
    .select("key, value");

  const result = { ...DEFAULT_SITE_CONTENT };

  if (error || !data) {
    return result;
  }

  for (const row of data) {
    const key = row.key as ContentKey;
    if (key in CONTENT_SCHEMAS) {
      const schema = CONTENT_SCHEMAS[key];
      const parsed = schema.safeParse(row.value);
      if (parsed.success) {
        Object.assign(result, { [key]: parsed.data });
      }
    }
  }

  return result;
};

const getCachedSiteContentMap = cache(
  unstable_cache(fetchAllSiteContentUncached, ["site-content-all"], {
    tags: ["site-content"],
    revalidate: 3600,
  })
);

export async function getSiteContent<K extends ContentKey>(
  key: K
): Promise<(typeof DEFAULT_SITE_CONTENT)[K]> {
  const all = await getCachedSiteContentMap();
  return all[key];
}

export async function getAllSiteContent(): Promise<typeof DEFAULT_SITE_CONTENT> {
  return fetchAllSiteContentUncached();
}

export async function updateSiteContent<K extends ContentKey>(
  key: K,
  value: unknown,
  memberId?: string
): Promise<void> {
  const schema = CONTENT_SCHEMAS[key];
  const validated = schema.parse(value);

  const { error } = await supabaseAdmin.from("site_content").upsert({
    key,
    value: validated as unknown as Json,
    updated_by: memberId ?? null,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    throw new Error(`Failed to save site content: ${error.message}`);
  }
}
