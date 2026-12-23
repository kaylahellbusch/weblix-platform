import { beforeEach, describe, expect, it, vi } from "vitest";
import { signupAction } from "./actions";

const { signUp, createClient, redirect } = vi.hoisted(() => ({ signUp: vi.fn(), createClient: vi.fn(), redirect: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient: createClient }));
vi.mock("next/navigation", () => ({ redirect }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("SIGNUP_ENABLED", "true");
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://app.example.com");
  createClient.mockResolvedValue({ auth: { signUp } });
});

describe("signup action", () => {
  it("enforces the feature flag inside the action", async () => {
    vi.stubEnv("SIGNUP_ENABLED", "false");
    expect((await signupAction({}, new FormData())).error).toContain("invite-only");
    expect(createClient).not.toHaveBeenCalled();
  });

  it("uses the confirmation redirect and treats registered errors like confirmation", async () => {
    signUp.mockResolvedValue({ data: { session: null }, error: Object.assign(new Error("already registered"), { code: "user_already_exists" }) });
    const data = new FormData();
    data.set("email", "person@example.com");
    data.set("password", "synthetic-password");
    expect(await signupAction({}, data)).toEqual({ message: "Check your email to finish creating your account. Open the link in the same browser where you signed up." });
    expect(signUp).toHaveBeenCalledWith({ email: "person@example.com", password: "synthetic-password", options: { emailRedirectTo: "https://app.example.com/auth/confirm?next=/admin" } });
  });

  it("redirects immediately when Supabase returns a session", async () => {
    signUp.mockResolvedValue({ data: { session: { access_token: "synthetic" } }, error: null });
    const data = new FormData();
    data.set("email", "person@example.com");
    data.set("password", "synthetic-password");
    await signupAction({}, data);
    expect(redirect).toHaveBeenCalledWith("/admin");
  });

  it("does not report success for other failures", async () => {
    signUp.mockResolvedValue({ data: { session: null }, error: Object.assign(new Error("weak"), { code: "weak_password" }) });
    const data = new FormData();
    data.set("email", "person@example.com");
    data.set("password", "synthetic-password");
    expect((await signupAction({}, data)).error).toContain("Unable to create");
  });
});
