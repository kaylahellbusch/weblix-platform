// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";

const { exchange, createClient } = vi.hoisted(() => ({ exchange: vi.fn(), createClient: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient: createClient }));

beforeEach(() => vi.clearAllMocks());

describe("auth confirmation route", () => {
  it.each([
    ["/update-password", "/reset-password?error=expired"],
    ["/admin", "/login?notice=confirm"],
  ])("uses the appropriate failure notice for %s", async (next, expected) => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://app.example.com");
    exchange.mockResolvedValue({ error: new Error("expired") });
    createClient.mockResolvedValue({ auth: { exchangeCodeForSession: exchange } });
    const response = await GET(new NextRequest(`http://request.test/auth/confirm?code=bad&next=${next}`));
    expect(response.headers.get("location")).toBe(`https://app.example.com${expected}`);
    vi.unstubAllEnvs();
  });

  it("rejects links without a PKCE code", async () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://app.example.com");
    createClient.mockResolvedValue({ auth: { exchangeCodeForSession: exchange } });
    const response = await GET(new NextRequest("http://request.test/auth/confirm?token_hash=ignored&type=recovery"));
    expect(exchange).not.toHaveBeenCalled();
    expect(response.headers.get("location")).toBe("https://app.example.com/login?notice=confirm");
    vi.unstubAllEnvs();
  });

  it("uses a relative redirect instead of the request host without an app origin", async () => {
    delete process.env.NEXT_PUBLIC_APP_URL;
    vi.stubEnv("NODE_ENV", "production");
    exchange.mockResolvedValue({ error: null });
    createClient.mockResolvedValue({ auth: { exchangeCodeForSession: exchange } });
    const response = await GET(new NextRequest("https://attacker.example/auth/confirm?code=good&next=/admin"));
    expect(response.headers.get("location")).toBe("/admin");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
    vi.unstubAllEnvs();
  });
});
