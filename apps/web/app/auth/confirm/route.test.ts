// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";

const { exchange, verify, createClient } = vi.hoisted(() => ({ exchange: vi.fn(), verify: vi.fn(), createClient: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient: createClient }));

describe("auth confirmation route", () => {
  it.each([
    ["/update-password", "/reset-password?error=expired"],
    ["/admin", "/login?notice=confirm"],
  ])("uses the appropriate failure notice for %s", async (next, expected) => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://app.example.com");
    exchange.mockResolvedValue({ error: new Error("expired") });
    createClient.mockResolvedValue({ auth: { exchangeCodeForSession: exchange, verifyOtp: verify } });
    const response = await GET(new NextRequest(`http://request.test/auth/confirm?code=bad&next=${next}`));
    expect(response.headers.get("location")).toBe(`https://app.example.com${expected}`);
    vi.unstubAllEnvs();
  });

  it("defaults a missing next to /admin and supports token hashes", async () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://app.example.com");
    verify.mockResolvedValue({ error: null });
    createClient.mockResolvedValue({ auth: { exchangeCodeForSession: exchange, verifyOtp: verify } });
    const response = await GET(new NextRequest("http://request.test/auth/confirm?token_hash=good&type=recovery"));
    expect(verify).toHaveBeenCalledWith({ token_hash: "good", type: "recovery" });
    expect(response.headers.get("location")).toBe("https://app.example.com/admin");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
    vi.unstubAllEnvs();
  });

  it("uses a relative redirect instead of the request host without an app origin", async () => {
    delete process.env.NEXT_PUBLIC_APP_URL;
    vi.stubEnv("NODE_ENV", "production");
    exchange.mockResolvedValue({ error: null });
    createClient.mockResolvedValue({ auth: { exchangeCodeForSession: exchange, verifyOtp: verify } });
    const response = await GET(new NextRequest("https://attacker.example/auth/confirm?code=good&next=/admin"));
    expect(response.headers.get("location")).toBe("/admin");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
    vi.unstubAllEnvs();
  });
});
