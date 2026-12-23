import { readTenantSite, xmlEscape } from "../tenant";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { publicUrl } = await readTenantSite(request);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${xmlEscape(`${publicUrl}/`)}</loc></url></urlset>`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
