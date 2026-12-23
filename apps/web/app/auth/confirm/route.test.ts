import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";

const { exchangeCodeForSession, verifyOtp } = vi.hoisted(() => ({ exchangeCodeForSession: vi.fn(), verifyOtp: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () => ({ auth: { exchangeCodeForSession, verifyOtp } }),
}));

const get = async (query: string) =>
  (await GET(new NextRequest(`https://spoofed.example.net/auth/confirm?${query}`))).headers.get("location");

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://app.example.com");
  exchangeCodeForSession.mockResolvedValue({ error: null });
  verifyOtp.mockResolvedValue({ error: null });
});

describe("auth confirm", () => {
  it("redirects to an allowed path on the configured origin", async () => {
    expect(await get("code=abc&next=/update-password")).toBe("https://app.example.com/update-password");
  });

  it("ignores a next path outside the allowlist", async () => {
    expect(await get("token_hash=abc&type=recovery&next=https://evil.example.org")).toBe("https://app.example.com/admin");
  });

  it("sends bad, expired or missing tokens to request a new link", async () => {
    const failure = "https://app.example.com/reset-password?error=expired";
    exchangeCodeForSession.mockResolvedValue({ error: new Error("expired") });
    expect(await get("code=abc")).toBe(failure);
    expect(await get("")).toBe(failure);
  });
});
