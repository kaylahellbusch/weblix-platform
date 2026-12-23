import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { isSubdomainUniqueViolation, SubdomainTakenError } from "./publishing";
import type { UpdateBusinessInput } from "./schema";
import type { CreateBusinessInput } from "@/lib/businesses/schema";

export type Business = Database["public"]["Tables"]["businesses"]["Row"];

type AppSupabaseClient = SupabaseClient<Database>;

export type PublishingUpdateInput = {
  published: boolean;
  subdomain?: string;
};

export async function updatePublishingForOwner(
  supabase: AppSupabaseClient,
  businessId: string,
  ownerId: string,
  input: PublishingUpdateInput,
): Promise<Business | null> {
  const update = input.subdomain === undefined
    ? { published: input.published }
    : { published: input.published, subdomain: input.subdomain };
  const { data, error } = await supabase
    .from("businesses")
    .update(update)
    .eq("owner_id", ownerId)
    .eq("id", businessId)
    .select("*")
    .maybeSingle();

  if (error) {
    if (isSubdomainUniqueViolation(error)) throw new SubdomainTakenError();
    throw new Error("Unable to update publishing.");
  }
  return data;
}

export async function updateBusinessForOwner(
  supabase: AppSupabaseClient,
  businessId: string,
  ownerId: string,
  input: UpdateBusinessInput,
): Promise<Business | null> {
  const { data, error } = await supabase
    .from("businesses")
    .update({
      subdomain: input.subdomain,
      published: input.published,
      name: input.name,
      industry: input.industry,
      phone: input.phone ?? null,
      email: input.email ?? null,
      website: input.website ?? null,
      city: input.city ?? null,
      state: input.state ?? null,
    })
    .eq("owner_id", ownerId)
    .eq("id", businessId)
    .select("*")
    .maybeSingle();

  if (error) {
    if (isSubdomainUniqueViolation(error)) throw new SubdomainTakenError();
    throw new Error("Unable to update business.");
  }
  return data;
}

export async function deleteBusinessForOwner(
  supabase: AppSupabaseClient,
  businessId: string,
  ownerId: string,
): Promise<{ id: string } | null> {
  const { data, error } = await supabase
    .from("businesses")
    .delete()
    .eq("owner_id", ownerId)
    .eq("id", businessId)
    .select("id")
    .maybeSingle();

  if (error) throw new Error("Unable to delete business.");
  return data;
}

export async function listBusinessesByOwner(
  supabase: AppSupabaseClient,
  ownerId: string,
): Promise<Business[]> {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Unable to load businesses.");
  }

  return data;
}

export async function getBusinessByIdForOwner(
  supabase: AppSupabaseClient,
  businessId: string,
  ownerId: string,
): Promise<Business | null> {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_id", ownerId)
    .eq("id", businessId)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to load business.");
  }

  return data;
}

export async function createBusinessForOwner(
  supabase: AppSupabaseClient,
  ownerId: string,
  input: CreateBusinessInput,
): Promise<Business> {
  const { data, error } = await supabase
    .from("businesses")
    .insert({
      owner_id: ownerId,
      name: input.name,
      industry: input.industry,
      phone: input.phone ?? null,
      email: input.email ?? null,
      website: input.website ?? null,
      city: input.city ?? null,
      state: input.state ?? null,
    })
    .select("*")
    .single();

  if (error) {
    // Keep database details and submitted values out of the client response/logs.
    console.error("Business creation failed", { code: error.code });
    throw new Error("Unable to create business.");
  }

  return data;
}
