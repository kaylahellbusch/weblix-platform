import { notFound } from "next/navigation";
import { publicSubdomain, publicWebsiteUrl } from "@/lib/website-content/host";
import { readPublicWebsite } from "@/lib/website-content/public";

export async function readTenantSite(request: Request) {
  const requestHost = request.headers.get("host");
  const subdomain = publicSubdomain(requestHost, process.env.ROOT_DOMAIN);
  const publicUrl = publicWebsiteUrl(subdomain, process.env.ROOT_DOMAIN, requestHost);
  if (!subdomain || !publicUrl) notFound();

  const preview = await readPublicWebsite(subdomain);
  if (!preview) notFound();
  return { preview, publicUrl };
}

export function xmlEscape(value: string): string {
  return value.replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;",
  })[character] ?? character);
}
