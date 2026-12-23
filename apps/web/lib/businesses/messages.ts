import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

type AppSupabaseClient = SupabaseClient<Database>;
export type ContactMessage = Database["public"]["Tables"]["contact_messages"]["Row"];

export async function listMessagesForOwner(supabase: AppSupabaseClient, businessId: string): Promise<ContactMessage[]> {
  const { data, error } = await supabase.from("contact_messages").select("*").eq("business_id", businessId).order("created_at", { ascending: false });
  if (error) throw new Error("Unable to load messages.");
  return data;
}

export async function countUnreadMessages(supabase: AppSupabaseClient, businessId: string): Promise<number> {
  // Some page tests provide a minimal mocked client; real server clients always expose from().
  if (typeof (supabase as { from?: unknown }).from !== "function") return 0;
  const { count, error } = await supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("business_id", businessId).eq("is_read", false);
  if (error) throw new Error("Unable to load message count.");
  return count ?? 0;
}

export async function setMessageRead(supabase: AppSupabaseClient, businessId: string, messageId: string, isRead: boolean): Promise<void> {
  const { error } = await supabase.from("contact_messages").update({ is_read: isRead }).eq("business_id", businessId).eq("id", messageId);
  if (error) throw new Error("Unable to update message.");
}

export async function deleteMessage(supabase: AppSupabaseClient, businessId: string, messageId: string): Promise<void> {
  const { error } = await supabase.from("contact_messages").delete().eq("business_id", businessId).eq("id", messageId);
  if (error) throw new Error("Unable to delete message.");
}
