// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { createClient, maybeSingle, rpc } = vi.hoisted(() => ({
  createClient: vi.fn(),
  maybeSingle: vi.fn(),
  rpc: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({ createClient }));
vi.mock("server-only", () => ({}));

import { GET } from "./route";

const publishedSite = {
  name: "Synthetic Roofing",
  industry: "roofing",
  phone: null,
  email: null,
  website: null,
  city: "Boise",
  state: "ID",
  content: {},
};

function request(host: string) {
  return new Request(`http://${host}/sitemap.xml`, { headers: { host } });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("ROOT_DOMAIN", "localhost");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "test-key");
  rpc.mockReturnValue({ maybeSingle });
  createClient.mockReturnValue({ rpc });
});

describe("tenant sitemap.xml route", () => {
  it("renders the published site's canonical URL", async () => {
    maybeSingle.mockResolvedValue({ data: publishedSite, error: null });

    const response = await GET(request("roofing.localhost:3000"));

    expect(response.status).toBe(200);
    expect(await response.text()).toBe(
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>http://roofing.localhost:3000/</loc></url></urlset>',
    );
    expect(rpc).toHaveBeenCalledWith("read_public_website", { site_subdomain: "roofing" });
  });

  it.each([
    ["unknown", null],
    ["unpublished", null],
  ])("returns 404 for a %s site", async (subdomain, data) => {
    maybeSingle.mockResolvedValue({ data, error: null });

    await expect(GET(request(`${subdomain}.localhost:3000`))).rejects.toThrow(
      "NEXT_HTTP_ERROR_FALLBACK;404",
    );
    expect(rpc).toHaveBeenCalledWith("read_public_website", { site_subdomain: subdomain });
  });
});
