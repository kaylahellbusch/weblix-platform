import { Brand } from "@/app/ui/brand";
import { requireAppHost } from "@/lib/auth/canonical";
import { ResetPasswordForm } from "./reset-password-form";

export default async function ResetPasswordPage({
  searchParams,
}: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  await requireAppHost(error === "expired" ? "/reset-password?error=expired" : "/reset-password");
  return (
    <main className="login-screen flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8"><Brand /></div>
        <h1 className="text-2xl font-semibold text-slate-900">Reset your password</h1>
        <p className="mt-2 text-sm text-slate-600">Enter your email and we’ll send a reset link if an account exists.</p>
        {error === "expired" ? <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">That link is expired or already used, or it was opened in another browser. Request a new link and open it in the same browser.</p> : null}
        <div className="mt-6"><ResetPasswordForm /></div>
      </section>
    </main>
  );
}
