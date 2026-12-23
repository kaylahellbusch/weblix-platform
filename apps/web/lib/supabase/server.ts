import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/lib/database.types";
import { getSupabaseConfig } from "@/lib/supabase/env";

function cookieOptions(options: Record<string, unknown> = {}) {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const secure = process.env.NODE_ENV === "production" && configuredUrl?.startsWith("https://");
  return { ...options, httpOnly: true, ...(secure ? { secure: true } : {}) };
}

export async function createSupabaseServerClient(): Promise<
  SupabaseClient<Database>
> {
  const cookieStore = await cookies();
  const { url, publishableKey } = getSupabaseConfig();

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, cookieOptions(options));
          });
        } catch {
          // Route handlers or proxy handle cookie updates when setting is unavailable.
        }
      },
    },
  });
}
