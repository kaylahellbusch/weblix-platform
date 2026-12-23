import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { getSupabaseConfig } from "@/lib/supabase/env";

export async function submitPublicContactMessage(input: {
  subdomain: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  honeypot: string;
}): Promise<boolean> {
  const client = publicClient();
  const { data, error } = await client.rpc("submit_contact_message", {
    site_subdomain: input.subdomain,
    visitor_name: input.name,
    visitor_phone: input.phone,
    visitor_email: input.email,
    visitor_message: input.message,
    honeypot: input.honeypot,
  });
  return !error && data === true;
}

function publicClient() {
  const { url, publishableKey } = getSupabaseConfig();
  return createClient<Database>(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export async function readPublicContactDetails(subdomain: string): Promise<{ phone: string | null; email: string | null } | null> {
  const { data, error } = await publicClient().rpc("read_public_website", { site_subdomain: subdomain }).maybeSingle();
  return error || !data ? null : { phone: data.phone, email: data.email };
}
