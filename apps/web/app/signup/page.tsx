import Link from "next/link";
import { Brand } from "@/app/ui/brand";
import { requireAppHost } from "@/lib/auth/canonical";
import { SignupForm } from "./signup-form";

// Read the flag per request, not at build time.
export const dynamic = "force-dynamic";

export default async function SignupPage() {
  const enabled = process.env.SIGNUP_ENABLED === "true";
  if (enabled) await requireAppHost("/signup");
  return (
    <main className="login-screen flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8"><Brand /></div>
        <h1 className="text-2xl font-semibold text-slate-900">Create account</h1>
        {enabled ? <><p className="mt-2 text-sm text-slate-600">Create your Weblix workspace account.</p><div className="mt-6"><SignupForm /></div></> : <p className="mt-4 text-sm text-slate-600">Account creation is invite-only. <Link href="/login" className="text-blue-700 hover:underline">Sign in</Link> with your invitation.</p>}
      </section>
    </main>
  );
}
