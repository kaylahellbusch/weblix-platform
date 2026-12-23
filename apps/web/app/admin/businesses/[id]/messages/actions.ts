"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { requireAuthenticatedUser } from "@/lib/auth/user";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { deleteBusyMessages, deleteMessage, setMessageRead } from "@/lib/businesses/messages";

function validIds(businessId: string, messageId: string) {
  return z.string().uuid().safeParse(businessId).success && z.string().uuid().safeParse(messageId).success;
}

export async function setMessageReadAction(businessId: string, messageId: string, formData: FormData) {
  if (!validIds(businessId, messageId)) notFound();
  await requireAuthenticatedUser();
  try {
    await setMessageRead(await createSupabaseServerClient(), businessId, messageId, formData.get("isRead") === "true");
  } catch {
    redirect(`/admin/businesses/${businessId}/messages?error=update`);
  }
  revalidatePath(`/admin/businesses/${businessId}/messages`);
  revalidatePath(`/admin/businesses/${businessId}`);
}

export async function deleteMessageAction(businessId: string, messageId: string) {
  if (!validIds(businessId, messageId)) notFound();
  await requireAuthenticatedUser();
  try {
    await deleteMessage(await createSupabaseServerClient(), businessId, messageId);
  } catch {
    redirect(`/admin/businesses/${businessId}/messages?error=delete`);
  }
  revalidatePath(`/admin/businesses/${businessId}/messages`);
  revalidatePath(`/admin/businesses/${businessId}`);
}

export async function deleteBusyMessagesAction(businessId: string, messageIds: string[]) {
  if (!z.string().uuid().safeParse(businessId).success || !z.array(z.string().uuid()).max(500).safeParse(messageIds).success) notFound();
  await requireAuthenticatedUser();
  let failed = false;
  try {
    await deleteBusyMessages(await createSupabaseServerClient(), businessId, messageIds);
  } catch {
    failed = true;
  }
  revalidatePath(`/admin/businesses/${businessId}/messages`);
  revalidatePath(`/admin/businesses/${businessId}`);
  if (failed) redirect(`/admin/businesses/${businessId}/messages?error=delete`);
}
