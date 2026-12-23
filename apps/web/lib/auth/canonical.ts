import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAppOrigin } from "@/lib/auth/redirect";

// Email links return to the app origin, and the browser secret they need is a
// host-only cookie, so these forms must be submitted from that same host.
export async function requireAppHost(path: string) {
  const origin = getAppOrigin();
  if (!origin) return;
  const host = (await headers()).get("host");
  if (host && host.toLowerCase() !== new URL(origin).host) redirect(`${origin}${path}`);
}
