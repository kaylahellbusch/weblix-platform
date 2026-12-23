"use server";

import { redirect } from "next/navigation";
import { hasRecentRecoveryClaims, RECOVERY_REQUIRED_MESSAGE } from "@/lib/auth/recovery";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type UpdatePasswordState = { error?: string };

export async function updatePasswordAction(
  _previousState: UpdatePasswordState,
  formData: FormData,
): Promise<UpdatePasswordState> {
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirmation) return { error: "Passwords do not match." };

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  if (!hasRecentRecoveryClaims(data?.claims)) return { error: RECOVERY_REQUIRED_MESSAGE };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Unable to update your password. Please request a new link." };
  let revokeError = false;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const { error: signOutError } = await supabase.auth.signOut({ scope: "others" });
      if (!signOutError) {
        revokeError = false;
        break;
      }
      revokeError = true;
    } catch {
      revokeError = true;
    }
  }
  if (revokeError) {
    console.error("Failed to revoke other sessions after password update");
  }
  redirect("/admin");
}
