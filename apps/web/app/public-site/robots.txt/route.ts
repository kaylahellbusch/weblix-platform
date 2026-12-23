import { readTenantSite } from "../tenant";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { publicUrl } = await readTenantSite(request);
  return new Response(`User-agent: *\nAllow: /\nSitemap: ${publicUrl}/sitemap.xml\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
