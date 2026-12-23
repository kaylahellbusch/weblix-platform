"use server";

import { redirect } from "next/navigation";
import { getAuthRedirectUrl } from "@/lib/auth/redirect";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type SignupState = { error?: string; message?: string };
const SIGNUP_CONFIRMATION_MESSAGE = "Check your email to finish creating your account. Open the link in the same browser where you signed up.";

export async function signupAction(
  _previousState: SignupState,
  formData: FormData,
): Promise<SignupState> {
  if (process.env.SIGNUP_ENABLED !== "true") {
    return { error: "Account creation is invite-only. Please sign in with an invitation." };
  }
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || password.length < 8) return { error: "Enter an email and a password of at least 8 characters." };
  const emailRedirectTo = getAuthRedirectUrl("/auth/confirm?next=/admin");
  if (!emailRedirectTo) return { error: "Account creation is not available right now. Please try again later." };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo },
  });
  // Only "already registered" is disguised; real failures must not look like success.
  if (error && error.code !== "user_already_exists") {
    return { error: "Unable to create the account. Try a stronger password or try again later." };
  }
  if (error) return { message: SIGNUP_CONFIRMATION_MESSAGE };
  if (data.session) redirect("/admin");
  return { message: SIGNUP_CONFIRMATION_MESSAGE };
}
