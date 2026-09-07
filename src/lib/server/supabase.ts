import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "./env";
import type { Database } from "@/lib/shared/database.types";

export const supabaseAdmin = createClient<Database>(
  env.SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);
