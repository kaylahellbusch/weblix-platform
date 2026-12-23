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
    signOut.mockResolvedValueOnce({ error: new Error("could not revoke other sessions") }).mockResolvedValueOnce({ error: null });
    await updatePasswordAction({}, data);
    expect(updateUser).toHaveBeenCalledWith({ password: "new-password" });
    expect(signOut).toHaveBeenCalledTimes(2);
    expect(signOut).toHaveBeenNthCalledWith(1, { scope: "others" });
    expect(signOut).toHaveBeenNthCalledWith(2, { scope: "others" });
    expect(redirect).toHaveBeenCalledWith("/admin");
  });

  it("logs a generic server error after returned sign-out errors", async () => {
    const data = new FormData();
    data.set("password", "new-password");
    data.set("confirmation", "new-password");
    getClaims.mockResolvedValueOnce({ data: { claims: { amr: [{ method: "recovery", timestamp: Math.floor(Date.now() / 1000) - 60 }] } } });
    updateUser.mockResolvedValueOnce({ error: null });
    signOut.mockResolvedValue({ error: new Error("email=person@example.com token=secret password=new-password") });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await updatePasswordAction({}, data);

    expect(signOut).toHaveBeenCalledTimes(2);
    expect(consoleError).toHaveBeenCalledWith("Failed to revoke other sessions after password update");
    expect(redirect).toHaveBeenCalledWith("/admin");
    consoleError.mockRestore();
  });

  it("does not fail the password change when session revocation throws", async () => {
    const data = new FormData();
    data.set("password", "new-password");
    data.set("confirmation", "new-password");
    getClaims.mockResolvedValueOnce({ data: { claims: { amr: [{ method: "recovery", timestamp: Math.floor(Date.now() / 1000) }] } } });
    updateUser.mockResolvedValueOnce({ error: null });
    signOut.mockRejectedValueOnce(new Error("network failure")).mockResolvedValueOnce({ error: null });
    await updatePasswordAction({}, data);
    expect(signOut).toHaveBeenCalledTimes(2);
    expect(redirect).toHaveBeenCalledWith("/admin");
  });

  it("rejects a recent one-time-link claim that is not a recovery", async () => {
    const data = new FormData();
    data.set("password", "new-password");
    data.set("confirmation", "new-password");
    getClaims.mockResolvedValueOnce({ data: { claims: { amr: [{ method: "otp", timestamp: Math.floor(Date.now() / 1000) }] } } });
    expect((await updatePasswordAction({}, data)).error).toContain("Request a new link");
    expect(updateUser).not.toHaveBeenCalled();
  });

  it("rejects a stale recovery claim", async () => {
    const data = new FormData();
    data.set("password", "new-password");
    data.set("confirmation", "new-password");
    getClaims.mockResolvedValueOnce({ data: { claims: { amr: [{ method: "recovery", timestamp: Math.floor(Date.now() / 1000) - 901 }] } } });
    expect((await updatePasswordAction({}, data)).error).toContain("Request a new link");
    expect(updateUser).not.toHaveBeenCalled();
  });
});
