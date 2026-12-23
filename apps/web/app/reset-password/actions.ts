"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAuthRedirectUrl, PASSWORD_RESET_MESSAGE } from "@/lib/auth/redirect";

export type ResetPasswordState = { error?: string; message?: string };

export async function resetPasswordAction(
  _previousState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const email = String(formData.get("email") ?? "").trim();
  const redirectTo = getAuthRedirectUrl("/auth/confirm?next=/update-password");

  if (!redirectTo) {
    return { error: "Password reset is not available right now. Please try again later." };
  }
  if (!email) return { error: "Email is required." };

  const supabase = await createSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  return { message: PASSWORD_RESET_MESSAGE };
}
