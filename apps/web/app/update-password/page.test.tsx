import { describe, expect, it, vi } from "vitest";
import UpdatePasswordPage from "./page";

const { getClaims, createClient, redirect } = vi.hoisted(() => ({ getClaims: vi.fn(), createClient: vi.fn(), redirect: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient: createClient }));
vi.mock("next/navigation", () => ({ redirect }));

describe("update password page", () => {
  it("sends an ordinary session to the request-a-new-link outcome", async () => {
    createClient.mockResolvedValue({ auth: { getClaims } });
    getClaims.mockResolvedValue({ data: { claims: { amr: [{ method: "password", timestamp: Math.floor(Date.now() / 1000) }] } } });
    await UpdatePasswordPage();
    expect(redirect).toHaveBeenCalledWith("/reset-password?error=expired");
  });
});
