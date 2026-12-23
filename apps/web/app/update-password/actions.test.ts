import { beforeEach, describe, expect, it, vi } from "vitest";
import { updatePasswordAction } from "./actions";

const { getClaims, updateUser, signOut, createClient, redirect } = vi.hoisted(() => ({ getClaims: vi.fn(), updateUser: vi.fn(), signOut: vi.fn(), createClient: vi.fn(), redirect: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient: createClient }));
vi.mock("next/navigation", () => ({ redirect }));

beforeEach(() => {
  vi.clearAllMocks();
  createClient.mockResolvedValue({ auth: { getClaims, updateUser, signOut } });
});

describe("update password action", () => {
  it("validates length and confirmation", async () => {
    const data = new FormData();
    data.set("password", "short");
    data.set("confirmation", "different");
    expect(await updatePasswordAction({}, data)).toEqual({ error: "Password must be at least 8 characters." });
    expect(createClient).not.toHaveBeenCalled();
  });

  it("rejects an ordinary signed-in session", async () => {
    const data = new FormData();
    data.set("password", "new-password");
    data.set("confirmation", "new-password");
    getClaims.mockResolvedValueOnce({ data: { claims: { amr: [{ method: "password", timestamp: Math.floor(Date.now() / 1000) }] } } });
    expect(await updatePasswordAction({}, data)).toEqual({ error: "Your reset link is expired or already used. Request a new link." });
    expect(updateUser).not.toHaveBeenCalled();
  });

  it("requires a recent recovery claim and signs out other sessions after updating", async () => {
    const data = new FormData();
    data.set("password", "new-password");
    data.set("confirmation", "new-password");
    getClaims.mockResolvedValueOnce({ data: { claims: { amr: [{ method: "recovery", timestamp: Math.floor(Date.now() / 1000) - 60 }] } } });
    updateUser.mockResolvedValueOnce({ error: null });
    signOut.mockResolvedValueOnce({ error: new Error("could not revoke other sessions") });
    await updatePasswordAction({}, data);
    expect(updateUser).toHaveBeenCalledWith({ password: "new-password" });
    expect(signOut).toHaveBeenCalledWith({ scope: "others" });
    expect(redirect).toHaveBeenCalledWith("/admin");
  });

  it("does not fail the password change when session revocation throws", async () => {
    const data = new FormData();
    data.set("password", "new-password");
    data.set("confirmation", "new-password");
    getClaims.mockResolvedValueOnce({ data: { claims: { amr: [{ method: "otp", timestamp: Math.floor(Date.now() / 1000) }] } } });
    updateUser.mockResolvedValueOnce({ error: null });
    signOut.mockRejectedValueOnce(new Error("network failure"));
    await updatePasswordAction({}, data);
    expect(redirect).toHaveBeenCalledWith("/admin");
  });

  it("rejects a stale recovery claim", async () => {
    const data = new FormData();
    data.set("password", "new-password");
    data.set("confirmation", "new-password");
    getClaims.mockResolvedValueOnce({ data: { claims: { amr: [{ method: "otp", timestamp: Math.floor(Date.now() / 1000) - 901 }] } } });
    expect((await updatePasswordAction({}, data)).error).toContain("Request a new link");
    expect(updateUser).not.toHaveBeenCalled();
  });
});
