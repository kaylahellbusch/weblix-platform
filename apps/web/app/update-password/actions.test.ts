import { beforeEach, describe, expect, it, vi } from "vitest";
import { updatePasswordAction } from "./actions";

const { getUser, updateUser, createClient, redirect } = vi.hoisted(() => ({ getUser: vi.fn(), updateUser: vi.fn(), createClient: vi.fn(), redirect: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient: createClient }));
vi.mock("next/navigation", () => ({ redirect }));

beforeEach(() => {
  vi.clearAllMocks();
  createClient.mockResolvedValue({ auth: { getUser, updateUser } });
});

describe("update password action", () => {
  it("validates length and confirmation", async () => {
    const data = new FormData();
    data.set("password", "short");
    data.set("confirmation", "different");
    expect(await updatePasswordAction({}, data)).toEqual({ error: "Password must be at least 8 characters." });
    expect(createClient).not.toHaveBeenCalled();
  });

  it("requires a signed-in user and updates a valid password", async () => {
    const data = new FormData();
    data.set("password", "new-password");
    data.set("confirmation", "new-password");
    getUser.mockResolvedValueOnce({ data: { user: { id: "user-1" } } });
    updateUser.mockResolvedValueOnce({ error: null });
    await updatePasswordAction({}, data);
    expect(updateUser).toHaveBeenCalledWith({ password: "new-password" });
    expect(redirect).toHaveBeenCalledWith("/admin");
  });
});
