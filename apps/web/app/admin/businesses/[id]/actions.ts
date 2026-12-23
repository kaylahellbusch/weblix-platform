"use server";

import { publishingSchema, SUBDOMAIN_TAKEN } from "@/lib/businesses/publishing";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import {
  getBusinessFieldErrors,
  getBusinessFormValues,
  type BusinessFormState,
} from "@/lib/businesses/form-state";
import { parseUpdateBusinessInput } from "@/lib/businesses/schema";
import {
  updateBusinessForCurrentUser,
  deleteBusinessForCurrentUser,
  updatePublishingForCurrentUser,
} from "@/lib/businesses/service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { PublishingFormState } from "@/lib/businesses/form-state";

export async function updateBusinessAction(
  businessId: string,
  _previousState: BusinessFormState,
  formData: FormData,
): Promise<BusinessFormState> {
  if (!z.string().uuid().safeParse(businessId).success) notFound();
  const values = getBusinessFormValues(formData);
  const parsed = parseUpdateBusinessInput(formData);
  if (!parsed.success) {
    return {
      values,
      fieldErrors: getBusinessFieldErrors(parsed.error.flatten().fieldErrors),
      formError: "Please fix the highlighted fields and try again.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const result = await updateBusinessForCurrentUser(supabase, businessId, parsed.data);
  if (result.status === "unauthenticated") redirect("/login");
  if (result.status === "not-found") notFound();
  if (result.status === "subdomain-taken") {
    return { values, fieldErrors: { subdomain: SUBDOMAIN_TAKEN }, formError: "Please fix the highlighted fields and try again." };
  }
  if (result.status === "error") {
    return { values, formError: "We could not save your changes. Please try again." };
  }

  // "layout" also refreshes the admin sidebar, which shows business names.
  revalidatePath("/admin", "layout");
  redirect(`/admin/businesses/${businessId}`);
}

export async function deleteBusinessAction(
  businessId: string,
  _previousState: BusinessFormState,
  formData: FormData,
): Promise<BusinessFormState> {
  if (!z.string().uuid().safeParse(businessId).success) notFound();
  if (formData.get("confirm") !== "delete") {
    return { formError: "Confirm deletion to delete this business." };
  }

  const supabase = await createSupabaseServerClient();
  const result = await deleteBusinessForCurrentUser(supabase, businessId);
  if (result.status === "unauthenticated") redirect("/login");
  if (result.status === "not-found") notFound();
  if (result.status === "error") {
    return { formError: "We could not delete this business. Please try again." };
  }

  revalidatePath("/admin", "layout");
  redirect("/admin");
}

export async function publishBusinessAction(
  businessId: string,
  _previousState: PublishingFormState,
  formData: FormData,
): Promise<PublishingFormState> {
  if (!z.string().uuid().safeParse(businessId).success) notFound();
  const published = formData.get("published") === "on";
  const submittedSubdomain = formData.get("subdomain");
  const subdomain = typeof submittedSubdomain === "string" ? submittedSubdomain : "";
  const values = { subdomain, published: published ? "on" : "" };
  const parsed = publishingSchema.safeParse({ subdomain, published });
  if (!parsed.success) {
    return {
      values,
      fieldErrors: { subdomain: parsed.error.flatten().fieldErrors.subdomain?.[0] },
      formError: "Please fix the highlighted field and try again.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const result = await updatePublishingForCurrentUser(supabase, businessId, {
    published,
    ...(published ? { subdomain: parsed.data.subdomain! } : {}),
  });
  if (result.status === "unauthenticated") redirect("/login");
  if (result.status === "not-found") notFound();
  if (result.status === "subdomain-taken") {
    return { values, fieldErrors: { subdomain: SUBDOMAIN_TAKEN }, formError: "Please fix the highlighted field and try again." };
  }
  if (result.status === "error") {
    return { values, formError: "We could not update publishing. Please try again." };
  }

  revalidatePath("/admin", "layout");
  return { values, saved: true };
}
