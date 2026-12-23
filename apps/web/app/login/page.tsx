import { Brand } from "@/app/ui/brand";
import { redirect } from "next/navigation";
import { LoginForm } from "@/app/login/login-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function LoginPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/admin");
  }

  return (
    <main className="login-screen flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8"><Brand /></div>
        <h1 className="text-2xl font-semibold text-slate-900">Sign in</h1>
        <p className="mt-2 text-sm text-slate-600">
          Manage your businesses and saved website content.
        </p>

        <div className="mt-6">
          <LoginForm signupEnabled={process.env.SIGNUP_ENABLED === "true"} />
        </div>
      </section>
    </main>
  );
}
