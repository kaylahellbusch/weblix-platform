import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetPasswordAction } from "./actions";

const { reset, createClient } = vi.hoisted(() => ({ reset: vi.fn(), createClient: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient: createClient }));

beforeEach(() => {
  vi.clearAllMocks();
  process.env.NEXT_PUBLIC_APP_URL = "https://app.example.com";
  vi.stubEnv("NODE_ENV", "test");
  createClient.mockResolvedValue({ auth: { resetPasswordForEmail: reset } });
});
afterEach(() => vi.unstubAllEnvs());

describe("reset password action", () => {
  it("uses the configured origin and a neutral success message on auth errors", async () => {
    reset.mockResolvedValue({ error: new Error("unknown email") });
    const data = new FormData();
    data.set("email", "person@example.com");
    const result = await resetPasswordAction({}, data);
    expect(reset).toHaveBeenCalledWith("person@example.com", { redirectTo: "https://app.example.com/auth/confirm?next=/update-password" });
    expect(result.message).toContain("If an account exists");
    expect(result.message).toContain("same browser");
  });

  it("does not send when production has no app URL", async () => {
    delete process.env.NEXT_PUBLIC_APP_URL;
    vi.stubEnv("NODE_ENV", "production");
    const data = new FormData();
    data.set("email", "person@example.com");
    expect((await resetPasswordAction({}, data)).error).toContain("not available");
    expect(reset).not.toHaveBeenCalled();
  });
});
