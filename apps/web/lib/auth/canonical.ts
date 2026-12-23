import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAppOrigin } from "@/lib/auth/redirect";

// Email links return to the app origin, and the browser secret they need is a
// host-only cookie, so these forms must be submitted from that same host.
export async function requireAppHost(path: string) {
  const origin = getAppOrigin();
  if (!origin) return;
  const app = new URL(origin);
  // Local servers often run on another port than the configured or default one.
  if (app.hostname === "localhost" || app.hostname === "127.0.0.1" || app.hostname === "[::1]") return;
  const host = (await headers()).get("host");
  if (host && host.toLowerCase() !== app.host) redirect(`${origin}${path}`);
}
