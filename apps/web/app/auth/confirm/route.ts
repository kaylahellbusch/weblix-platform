import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAppOrigin } from "@/lib/auth/redirect";

const allowedNext = new Set(["/update-password", "/admin"]);
const failurePath = "/reset-password?error=expired";

function redirectFor(path: string) {
  const origin = getAppOrigin();
  const response = origin
    ? NextResponse.redirect(new URL(path, origin))
    : new NextResponse(null, { status: 307, headers: { Location: path } });
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export async function GET(request: NextRequest) {
  const nextParam = request.nextUrl.searchParams.get("next");
  const next = nextParam && allowedNext.has(nextParam) ? nextParam : "/admin";
  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const supabase = await createSupabaseServerClient();

  const result = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
      : { error: new Error("Missing confirmation token") };

  if (result.error) {
    return redirectFor(next === "/update-password" ? failurePath : "/login?notice=confirm");
  }
  return redirectFor(next);
}
