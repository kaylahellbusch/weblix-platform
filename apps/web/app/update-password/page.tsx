import { redirect } from "next/navigation";
import { Brand } from "@/app/ui/brand";
import { hasRecentRecoveryClaims } from "@/lib/auth/recovery";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { UpdatePasswordForm } from "./update-password-form";

export default async function UpdatePasswordPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) redirect("/login");
  if (!hasRecentRecoveryClaims(data?.claims)) redirect("/reset-password?error=expired");
  return (
    <main className="login-screen flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8"><Brand /></div>
        <h1 className="text-2xl font-semibold text-slate-900">Choose a new password</h1>
        <p className="mt-2 text-sm text-slate-600">Your new password must be at least 8 characters.</p>
        <div className="mt-6"><UpdatePasswordForm /></div>
      </section>
    </main>
  );
}
